import type { TaskRow } from "../services/tasks";
import { getDealDisplayName } from "./deals";

/**
 * Tâches liées aux objets + file de tâches (refonte « objets », 2026-12-10).
 * Logique pure : fiches liées à une tâche, fiche ouverte par la file, ordre
 * de la file, libellé d'échéance, dates de replanification, recherche du
 * champ « Lié à », état de file conservé pendant la session.
 */

export type LinkedObjectKind = "deal" | "contact" | "company";

export interface LinkedObject {
  kind: LinkedObjectKind;
  id: string;
  label: string;
  to: string;
}

export const LINKED_OBJECT_KIND_LABELS: Record<LinkedObjectKind, string> = {
  deal: "Opportunité",
  contact: "Contact",
  company: "Entreprise",
};

/** Fiches liées à une tâche, dans l'ordre où la file les ouvre : opportunité, contact, entreprise (le plus précis d'abord). */
export function taskLinkedObjects(task: TaskRow): LinkedObject[] {
  const out: LinkedObject[] = [];
  if (task.deal_id) {
    out.push({
      kind: "deal",
      id: task.deal_id,
      label: task.deals ? getDealDisplayName(task.deals) : "Opportunité",
      to: `/opportunities/${task.deal_id}`,
    });
  }
  if (task.contact_id) {
    out.push({
      kind: "contact",
      id: task.contact_id,
      label: task.contacts ? `${task.contacts.first_name} ${task.contacts.last_name}` : "Contact",
      to: `/contacts/${task.contact_id}`,
    });
  }
  if (task.company_id) {
    out.push({
      kind: "company",
      id: task.company_id,
      label: task.companies?.name ?? "Entreprise",
      to: `/companies/${task.company_id}`,
    });
  }
  return out;
}

/** Fiche ouverte par la file pour cette tâche — `null` : la tâche n'est liée à rien (elle s'affiche sur la page Tâches). */
export function taskQueueTarget(task: TaskRow): LinkedObject | null {
  return taskLinkedObjects(task)[0] ?? null;
}

/** File : tâches non terminées de la vue, échéance la plus proche d'abord, celles sans échéance en dernier (ordre stable sinon). */
export function buildTaskQueue(tasks: TaskRow[]): TaskRow[] {
  return tasks
    .filter((t) => t.status !== "done")
    .map((t, i) => ({ t, i }))
    .sort((a, b) => {
      if (a.t.due_date && b.t.due_date && a.t.due_date !== b.t.due_date) return a.t.due_date < b.t.due_date ? -1 : 1;
      if (!a.t.due_date !== !b.t.due_date) return a.t.due_date ? -1 : 1;
      return a.i - b.i;
    })
    .map(({ t }) => t);
}

function localIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Libellé d'échéance du bandeau : « En retard · échéance hier », « Aujourd'hui », « Demain », ou la date. */
export function dueLabel(due: string | null, now: Date): { label: string; late: boolean } {
  if (!due) return { label: "Sans échéance", late: false };
  const day = due.slice(0, 10);
  const today = localIsoDate(now);
  const diffDays = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
  if (diffDays === 0) return { label: "Aujourd'hui", late: false };
  if (diffDays === 1) return { label: "Demain", late: false };
  if (diffDays === -1) return { label: "En retard · échéance hier", late: true };
  if (diffDays < 0) return { label: `En retard · ${-diffDays} j`, late: true };
  const [y, m, d] = day.split("-").map(Number);
  return { label: new Date(y!, m! - 1, d!).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }), late: false };
}

export type RescheduleOption = "tomorrow" | "in3days" | "nextMonday";

export const RESCHEDULE_LABELS: Record<RescheduleOption, string> = {
  tomorrow: "Demain",
  in3days: "Dans 3 jours",
  nextMonday: "Lundi prochain",
};

/** Nouvelle échéance (AAAA-MM-JJ, jour local) pour « Replanifier ». */
export function rescheduleDate(option: RescheduleOption, now: Date): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (option === "tomorrow") d.setDate(d.getDate() + 1);
  else if (option === "in3days") d.setDate(d.getDate() + 3);
  else d.setDate(d.getDate() + (((8 - d.getDay()) % 7) || 7));
  return localIsoDate(d);
}

export interface LinkableSources {
  contacts: Array<{ id: string; first_name: string; last_name: string; companies?: { name: string } | null }>;
  companies: Array<{ id: string; name: string; city?: string | null }>;
  deals: Array<{ id: string; name: string | null; company_name: string }>;
}

export interface LinkableResult {
  kind: LinkedObjectKind;
  id: string;
  label: string;
  hint: string | null;
}

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

/** Recherche du champ « Lié à » : contacts, entreprises et opportunités dont le libellé contient la saisie (accents ignorés). */
export function searchLinkableObjects(query: string, sources: LinkableSources, limitPerKind = 5): Record<LinkedObjectKind, LinkableResult[]> {
  const q = normalize(query.trim());
  const match = (...texts: Array<string | null | undefined>) => !q || texts.some((t) => t && normalize(t).includes(q));
  return {
    contact: sources.contacts
      .filter((c) => match(`${c.first_name} ${c.last_name}`, c.companies?.name))
      .slice(0, limitPerKind)
      .map((c) => ({ kind: "contact", id: c.id, label: `${c.first_name} ${c.last_name}`, hint: c.companies?.name ?? null })),
    company: sources.companies
      .filter((c) => match(c.name))
      .slice(0, limitPerKind)
      .map((c) => ({ kind: "company", id: c.id, label: c.name, hint: c.city ?? null })),
    deal: sources.deals
      .filter((d) => match(getDealDisplayName(d), d.company_name))
      .slice(0, limitPerKind)
      .map((d) => ({ kind: "deal", id: d.id, label: getDealDisplayName(d), hint: d.company_name })),
  };
}

/** État de la file conservé pendant la session (sessionStorage) : la file survit à un rechargement de page. */
export interface TaskQueueState {
  taskIds: string[];
  index: number;
  /** Nom de la vue d'origine (ex. « En retard »), rappelé dans le bandeau. */
  viewLabel: string;
}

export function parseTaskQueueState(raw: string | null): TaskQueueState | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<TaskQueueState>;
    if (!Array.isArray(v.taskIds) || v.taskIds.length === 0 || !v.taskIds.every((id) => typeof id === "string")) return null;
    const index = typeof v.index === "number" && Number.isInteger(v.index) ? Math.min(Math.max(v.index, 0), v.taskIds.length - 1) : 0;
    return { taskIds: v.taskIds, index, viewLabel: typeof v.viewLabel === "string" ? v.viewLabel : "Tâches" };
  } catch {
    return null;
  }
}

/** Position suivante/précédente dans la file — `null` quand on sort de la file (fin atteinte). */
export function moveInQueue(state: TaskQueueState, delta: number): TaskQueueState | null {
  const index = state.index + delta;
  if (index < 0) return { ...state, index: 0 };
  if (index >= state.taskIds.length) return null;
  return { ...state, index };
}

/** Après « Terminer » : la tâche sort de la file, on reste sur la même position (qui désigne désormais la suivante). */
export function completeInQueue(state: TaskQueueState): TaskQueueState | null {
  const taskIds = state.taskIds.filter((_, i) => i !== state.index);
  if (taskIds.length === 0) return null;
  if (state.index >= taskIds.length) return null;
  return { ...state, taskIds, index: state.index };
}

/** Démarre une file sur `startTaskId` (clic sur une tâche) ou sur la première tâche. */
export function startQueue(queue: TaskRow[], viewLabel: string, startTaskId?: string): TaskQueueState | null {
  if (queue.length === 0) return null;
  const taskIds = queue.map((t) => t.id);
  const index = startTaskId ? Math.max(taskIds.indexOf(startTaskId), 0) : 0;
  return { taskIds, index, viewLabel };
}

/** Page à ouvrir pour une tâche de la file : sa fiche liée, ou la page Tâches si elle n'est liée à rien. */
export function queueTaskPath(task: TaskRow | undefined): string {
  return (task && taskQueueTarget(task)?.to) ?? "/tasks";
}
