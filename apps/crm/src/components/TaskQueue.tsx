import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { notifyTasksChanged, useTasks } from "../hooks/useTasks";
import {
  LINKED_OBJECT_KIND_LABELS,
  RESCHEDULE_LABELS,
  completeInQueue,
  dueLabel,
  moveInQueue,
  parseTaskQueueState,
  queueTaskPath,
  rescheduleDate,
  startQueue,
  taskLinkedObjects,
  taskQueueTarget,
} from "../lib/taskQueue";
import type { RescheduleOption, TaskQueueState } from "../lib/taskQueue";
import type { TaskRow } from "../services/tasks";
import { useToast } from "./ui/toast";

const STORAGE_KEY = "dmh.taskQueue";

const TYPE_LABELS: Record<string, string> = { call: "Appel", email: "E-mail", meeting: "RDV", data: "Donnée" };
const TYPE_ICONS: Record<string, string> = { call: "☏", email: "✉", meeting: "◷", data: "☑" };
const PRIORITY_LABELS: Record<string, string> = { high: "Priorité haute", normal: "Priorité normale", low: "Priorité basse" };

interface TaskQueueContextValue {
  state: TaskQueueState | null;
  /** Démarre la file sur la vue donnée (tâches déjà triées), à partir de `startTaskId` ou de la première. */
  start: (queue: TaskRow[], viewLabel: string, startTaskId?: string) => void;
  go: (next: TaskQueueState | null, tasks: TaskRow[]) => void;
  stop: () => void;
}

const TaskQueueContext = createContext<TaskQueueContextValue | null>(null);

export function useTaskQueue(): TaskQueueContextValue {
  const ctx = useContext(TaskQueueContext);
  if (!ctx) throw new Error("useTaskQueue doit être utilisé sous <TaskQueueProvider>");
  return ctx;
}

/**
 * File de tâches (tâches liées aux objets, 2026-12-10) : l'état (ids de la
 * vue d'origine + position) vit dans sessionStorage pour survivre à un
 * rechargement ; chaque pas ouvre la fiche liée à la tâche courante.
 */
export function TaskQueueProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [state, setState] = useState<TaskQueueState | null>(() => parseTaskQueueState(sessionStorage.getItem(STORAGE_KEY)));

  useEffect(() => {
    if (state) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    else sessionStorage.removeItem(STORAGE_KEY);
  }, [state]);

  const go = useCallback(
    (next: TaskQueueState | null, tasks: TaskRow[]) => {
      setState(next);
      if (!next) return;
      const task = tasks.find((t) => t.id === next.taskIds[next.index]);
      navigate(queueTaskPath(task));
    },
    [navigate],
  );

  const start = useCallback((queue: TaskRow[], viewLabel: string, startTaskId?: string) => go(startQueue(queue, viewLabel, startTaskId), queue), [go]);
  const stop = useCallback(() => setState(null), []);

  const value = useMemo(() => ({ state, start, go, stop }), [state, start, go, stop]);
  return <TaskQueueContext.Provider value={value}>{children}</TaskQueueContext.Provider>;
}

const ghostButton =
  "rounded-full border border-white/25 px-4 py-2.5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-transparent";

/** Bandeau en haut de page tant qu'une file est active (rendu par le layout, au-dessus de chaque page). */
export function TaskQueueBanner() {
  const { state } = useTaskQueue();
  if (!state) return null;
  return <ActiveTaskQueueBanner state={state} />;
}

function ActiveTaskQueueBanner({ state }: { state: TaskQueueState }) {
  const { tasks, loading, changeStatus, update } = useTasks();
  const { go, stop } = useTaskQueue();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);

  const task = tasks.find((t) => t.id === state.taskIds[state.index]);
  const total = state.taskIds.length;
  const position = state.index + 1;
  const upcoming = state.taskIds
    .slice(state.index + 1, state.index + 3)
    .map((id) => tasks.find((t) => t.id === id))
    .filter((t): t is TaskRow => Boolean(t));
  const remaining = Math.max(total - position - upcoming.length, 0);
  const target = task ? taskQueueTarget(task) : null;
  const expectedPath = queueTaskPath(task);
  const due = dueLabel(task?.due_date ?? null, new Date());

  function finish(message: string) {
    stop();
    toast(message, "success");
    navigate("/tasks");
  }

  async function handleComplete() {
    if (!task) return;
    setBusy(true);
    try {
      await changeStatus(task.id, "done");
      notifyTasksChanged();
      const next = completeInQueue(state);
      if (!next) finish("File terminée : plus aucune tâche dans cette vue.");
      else go(next, tasks);
    } catch (err) {
      toast((err as Error).message, "destructive");
    } finally {
      setBusy(false);
    }
  }

  async function handleReschedule(option: RescheduleOption) {
    if (!task) return;
    setRescheduleOpen(false);
    setBusy(true);
    try {
      await update(task.id, { dueDate: rescheduleDate(option, new Date()) });
      notifyTasksChanged();
      toast(`Tâche replanifiée : ${RESCHEDULE_LABELS[option].toLowerCase()}.`, "success");
      const next = moveInQueue(state, 1);
      if (!next) finish("Fin de la file.");
      else go(next, tasks);
    } catch (err) {
      toast((err as Error).message, "destructive");
    } finally {
      setBusy(false);
    }
  }

  function handleNext() {
    const next = moveInQueue(state, 1);
    if (!next) finish("Fin de la file.");
    else go(next, tasks);
  }

  return (
    <section
      aria-label="File de tâches"
      className="sticky top-0 z-20 mx-4 mt-4 flex flex-col gap-3 rounded-2xl bg-[#1A1A1A] px-5 py-4 text-[#F6F4EF] shadow-lg ring-1 ring-white/10 md:mx-6"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-brand">File de tâches</span>
        <span className="text-sm font-semibold text-[#D9D6CF]">
          Tâche {position} / {total}
        </span>
        <span aria-hidden="true" className="h-1.5 min-w-[80px] flex-1 overflow-hidden rounded-full bg-white/15">
          <span className="block h-full bg-brand" style={{ width: `${(position / total) * 100}%` }} />
        </span>
        <span className="text-sm text-[#BDBAB3]">Vue : {state.viewLabel}</span>
        <button type="button" onClick={stop} className="rounded-full border border-white/25 px-3 py-1.5 text-xs font-medium text-[#D9D6CF] hover:bg-white/10">
          Quitter la file ✕
        </button>
      </div>

      {loading && !task ? (
        <p className="text-sm text-[#BDBAB3]">Chargement de la tâche…</p>
      ) : !task ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#D9D6CF]">Cette tâche n’existe plus (supprimée ou hors de votre accès).</p>
          <button type="button" onClick={handleNext} className={ghostButton}>
            Suivante ›
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
          <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-lg text-[#1A1A1A]">
            {TYPE_ICONS[task.task_type ?? ""] ?? "☑"}
          </span>
          <div className="min-w-0 flex-[1_1_320px]">
            <h2 className="font-heading text-xl font-bold leading-tight text-white">{task.title}</h2>
            <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
              <span className={`rounded-full px-2.5 py-1 ${due.late ? "bg-[#5A2414] text-[#F7D4C8]" : "bg-white/15"}`}>{due.label}</span>
              {task.task_type && <span className="rounded-full bg-white/15 px-2.5 py-1">{TYPE_LABELS[task.task_type] ?? task.task_type}</span>}
              <span className="rounded-full bg-white/15 px-2.5 py-1">{PRIORITY_LABELS[task.priority] ?? task.priority}</span>
              {taskLinkedObjects(task).map((o) => (
                <Link key={o.kind} to={o.to} className="rounded-full bg-white/10 px-2.5 py-1 font-medium underline-offset-2 hover:underline">
                  {LINKED_OBJECT_KIND_LABELS[o.kind]} · {o.label}
                </Link>
              ))}
            </div>
            {task.description && <p className="mt-2 max-w-[72ch] whitespace-pre-line text-sm text-[#D9D6CF]">{task.description}</p>}
            {!target && <p className="mt-2 text-sm text-[#BDBAB3]">Tâche liée à aucune fiche.</p>}
            {target && location.pathname !== expectedPath && (
              <Link to={target.to} className="mt-2 inline-block text-sm font-semibold text-brand underline-offset-2 hover:underline">
                ↩ Revenir à la fiche de la tâche
              </Link>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => go(moveInQueue(state, -1), tasks)} disabled={busy || state.index === 0} className={ghostButton}>
              ‹ Précédente
            </button>
            <div className="relative">
              <button type="button" onClick={() => setRescheduleOpen((o) => !o)} disabled={busy} aria-expanded={rescheduleOpen} className={ghostButton}>
                Replanifier ▾
              </button>
              {rescheduleOpen && (
                <div role="menu" className="absolute right-0 z-30 mt-1 w-44 rounded-lg border border-border bg-card p-1 text-sm text-foreground shadow-lg">
                  {(Object.keys(RESCHEDULE_LABELS) as RescheduleOption[]).map((o) => (
                    <button key={o} type="button" role="menuitem" onClick={() => handleReschedule(o)} className="block w-full rounded px-3 py-2 text-left hover:bg-muted">
                      {RESCHEDULE_LABELS[o]}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleComplete}
              disabled={busy}
              className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-[#1A1A1A] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              ✓ Terminer et suivante
            </button>
            <button type="button" onClick={handleNext} disabled={busy} className={ghostButton}>
              Suivante ›
            </button>
          </div>
        </div>
      )}

      {(upcoming.length > 0 || remaining > 0) && (
        <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-white/15 pt-3 text-sm text-[#BDBAB3]">
          <span>À suivre :</span>
          {upcoming.map((t, i) => {
            const link = taskQueueTarget(t);
            return (
              <span key={t.id} className="text-[#F6F4EF]">
                {position + i + 1} · {t.title}
                {link && <span className="text-[#BDBAB3]"> — {link.label}</span>}
              </span>
            );
          })}
          {remaining > 0 && <span>+ {remaining} autre{remaining > 1 ? "s" : ""}</span>}
        </div>
      )}
    </section>
  );
}
