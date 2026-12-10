import { describe, expect, it } from "vitest";
import {
  buildTaskQueue,
  completeInQueue,
  moveInQueue,
  queueTaskPath,
  startQueue,
  dueLabel,
  parseTaskQueueState,
  rescheduleDate,
  linkableOptions,
  taskLinkedObjects,
  taskQueueTarget,
} from "./taskQueue";
import type { TaskRow } from "../services/tasks";

function task(overrides: Partial<TaskRow> = {}): TaskRow {
  return {
    id: "t1",
    title: "Relancer",
    description: null,
    due_date: null,
    status: "to_do",
    assigned_to: null,
    contact_id: null,
    company_id: null,
    deal_id: null,
    task_type: null,
    priority: "normal",
    origin: "manual",
    contacts: null,
    companies: null,
    deals: null,
    ...overrides,
  };
}

const linked = task({
  contact_id: "c1",
  contacts: { first_name: "Sophie", last_name: "Lambert" },
  company_id: "co1",
  companies: { name: "Ferronnerie" },
  deal_id: "d1",
  deals: { company_name: "Ferronnerie", name: "Accompagnement" },
});

describe("taskLinkedObjects / taskQueueTarget", () => {
  it("toutes les fiches liées, opportunité d'abord puis contact puis entreprise", () => {
    expect(taskLinkedObjects(linked).map((o) => [o.kind, o.label, o.to])).toEqual([
      ["deal", "Accompagnement", "/opportunities/d1"],
      ["contact", "Sophie Lambert", "/contacts/c1"],
      ["company", "Ferronnerie", "/companies/co1"],
    ]);
    expect(taskQueueTarget(linked)?.to).toBe("/opportunities/d1");
  });

  it("sans opportunité : le contact ; sans rien : null", () => {
    expect(taskQueueTarget(task({ contact_id: "c1", company_id: "co1" }))?.to).toBe("/contacts/c1");
    expect(taskQueueTarget(task({ company_id: "co1" }))?.to).toBe("/companies/co1");
    expect(taskQueueTarget(task())).toBeNull();
  });
});

describe("buildTaskQueue", () => {
  it("non terminées, par échéance, sans échéance en dernier, ordre stable", () => {
    const q = buildTaskQueue([
      task({ id: "a", due_date: null }),
      task({ id: "b", due_date: "2026-12-12" }),
      task({ id: "c", due_date: "2026-12-09", status: "done" }),
      task({ id: "d", due_date: "2026-12-08" }),
      task({ id: "e", due_date: null }),
      task({ id: "f", due_date: "2026-12-12" }),
    ]);
    expect(q.map((t) => t.id)).toEqual(["d", "b", "f", "a", "e"]);
  });
});

describe("dueLabel", () => {
  const now = new Date(2026, 11, 10, 15, 0);
  it("retard, aujourd'hui, demain, plus tard, sans échéance", () => {
    expect(dueLabel("2026-12-09", now)).toEqual({ label: "En retard · échéance hier", late: true });
    expect(dueLabel("2026-12-06", now)).toEqual({ label: "En retard · 4 j", late: true });
    expect(dueLabel("2026-12-10", now)).toEqual({ label: "Aujourd'hui", late: false });
    expect(dueLabel("2026-12-11T09:00:00Z", now)).toEqual({ label: "Demain", late: false });
    expect(dueLabel("2026-12-20", now).late).toBe(false);
    expect(dueLabel(null, now)).toEqual({ label: "Sans échéance", late: false });
  });
});

describe("rescheduleDate", () => {
  it("demain, dans 3 jours, lundi prochain (jamais aujourd'hui)", () => {
    const thursday = new Date(2026, 11, 10, 18, 0);
    expect(rescheduleDate("tomorrow", thursday)).toBe("2026-12-11");
    expect(rescheduleDate("in3days", thursday)).toBe("2026-12-13");
    expect(rescheduleDate("nextMonday", thursday)).toBe("2026-12-14");
    const monday = new Date(2026, 11, 14, 9, 0);
    expect(rescheduleDate("nextMonday", monday)).toBe("2026-12-21");
    expect(rescheduleDate("tomorrow", new Date(2026, 11, 31))).toBe("2027-01-01");
  });
});

describe("linkableOptions", () => {
  const sources = {
    contacts: [
      { id: "c2", first_name: "Marc", last_name: "Petit", companies: { name: "Groupe Techno Soudure" } },
      { id: "c1", first_name: "Jean", last_name: "Reblochon", companies: null },
    ],
    companies: [
      { id: "co1", name: "Groupe Techno Soudure", city: "Lyon" },
      { id: "co2", name: "Électricité Petit", city: null },
    ],
    deals: [
      { id: "d1", name: null, company_name: "Groupe Techno Soudure" },
      { id: "d2", name: "Accompagnement", company_name: "Atelier" },
    ],
  };

  it("contacts triés par nom, avec leur entreprise", () => {
    expect(linkableOptions("contact", sources)).toEqual([
      { value: "c1", label: "Jean Reblochon" },
      { value: "c2", label: "Marc Petit — Groupe Techno Soudure" },
    ]);
  });

  it("entreprises avec la ville, tri sans tenir compte des accents", () => {
    expect(linkableOptions("company", sources).map((o) => o.label)).toEqual(["Électricité Petit", "Groupe Techno Soudure — Lyon"]);
  });

  it("opportunités : pas de complément quand le nom est déjà celui de l'entreprise", () => {
    expect(linkableOptions("deal", sources).map((o) => o.label)).toEqual(["Accompagnement — Atelier", "Groupe Techno Soudure"]);
  });
});

describe("parseTaskQueueState", () => {
  it("relit un état valide et borne l'index", () => {
    expect(parseTaskQueueState(JSON.stringify({ taskIds: ["a", "b"], index: 5, viewLabel: "En retard" }))).toEqual({
      taskIds: ["a", "b"],
      index: 1,
      viewLabel: "En retard",
    });
  });
  it("rejette un état absent ou corrompu", () => {
    expect(parseTaskQueueState(null)).toBeNull();
    expect(parseTaskQueueState("{oops")).toBeNull();
    expect(parseTaskQueueState(JSON.stringify({ taskIds: [] }))).toBeNull();
    expect(parseTaskQueueState(JSON.stringify({ taskIds: [1, 2] }))).toBeNull();
  });
});

describe("navigation dans la file", () => {
  const s = { taskIds: ["a", "b", "c"], index: 1, viewLabel: "En retard" };
  it("avance, recule, borne au début, sort à la fin", () => {
    expect(moveInQueue(s, 1)?.index).toBe(2);
    expect(moveInQueue(s, -1)?.index).toBe(0);
    expect(moveInQueue({ ...s, index: 0 }, -1)?.index).toBe(0);
    expect(moveInQueue({ ...s, index: 2 }, 1)).toBeNull();
  });
  it("terminer retire la tâche et pointe sur la suivante ; la dernière termine la file", () => {
    expect(completeInQueue(s)).toEqual({ taskIds: ["a", "c"], index: 1, viewLabel: "En retard" });
    expect(completeInQueue({ ...s, index: 2 })).toBeNull();
    expect(completeInQueue({ taskIds: ["a"], index: 0, viewLabel: "x" })).toBeNull();
  });
  it("démarre sur la tâche cliquée ou la première", () => {
    const q = [task({ id: "a" }), task({ id: "b" })];
    expect(startQueue(q, "Vue", "b")?.index).toBe(1);
    expect(startQueue(q, "Vue", "zz")?.index).toBe(0);
    expect(startQueue([], "Vue")).toBeNull();
  });
  it("chemin : fiche liée ou page Tâches", () => {
    expect(queueTaskPath(task({ deal_id: "d1" }))).toBe("/opportunities/d1");
    expect(queueTaskPath(task())).toBe("/tasks");
    expect(queueTaskPath(undefined)).toBe("/tasks");
  });
});
