import { useCallback, useEffect, useState } from "react";
import type { TaskStatus } from "@dmh/types";
import { supabase } from "../lib/supabase";
import { createTask, deleteTasks, listTasks, updateTask, updateTaskStatus } from "../services/tasks";
import type { TaskInsert, TaskRow, TaskUpdate } from "../services/tasks";

const TASKS_CHANGED_EVENT = "dmh:tasks-changed";

/** Prévient les autres listes de tâches affichées qu'une tâche a changé. */
export function notifyTasksChanged(): void {
  window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
}

export function useTasks() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    return listTasks(supabase)
      .then(setTasks)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Une tâche modifiée ailleurs (bandeau de file de tâches) : la liste se recharge.
  useEffect(() => {
    const onChange = () => void load();
    window.addEventListener(TASKS_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(TASKS_CHANGED_EVENT, onChange);
  }, [load]);

  async function create(input: TaskInsert): Promise<void> {
    await createTask(supabase, input);
    await load();
  }

  async function changeStatus(id: string, status: TaskStatus): Promise<void> {
    await updateTaskStatus(supabase, id, status);
    await load();
  }

  async function update(id: string, patch: TaskUpdate): Promise<void> {
    await updateTask(supabase, id, patch);
    await load();
  }

  async function remove(ids: string[]): Promise<number> {
    const deleted = await deleteTasks(supabase, ids);
    await load();
    notifyTasksChanged();
    return deleted;
  }

  return { tasks, loading, error, create, changeStatus, update, remove, reload: load };
}
