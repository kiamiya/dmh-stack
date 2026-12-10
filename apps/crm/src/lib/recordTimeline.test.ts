import { describe, expect, it } from "vitest";
import {
  buildRecordTimeline,
  countRecordTimeline,
  currentStatusSince,
  filterRecordTimeline,
  groupRecordTimelineByMonth,
  interactionCategory, formatTimelineDate } from "./recordTimeline";

const input = {
  interactions: [
    { id: "i1", prospect_id: "p1", type: "email_sent" as const, subject: "Bonjour", content: null, occurred_at: "2026-08-22T15:00:00Z", created_by: null },
    { id: "i2", prospect_id: "p1", type: "call" as const, subject: null, content: "Rappeler", occurred_at: "2026-09-02T09:00:00Z", created_by: "s1" },
    { id: "i3", prospect_id: "p1", type: "linkedin_replied" as const, subject: null, content: null, occurred_at: "2026-08-25T08:00:00Z", created_by: null },
  ],
  statusHistory: [
    { prospect_id: "p1", old_status: null, new_status: "to_enrich" as const, changed_by: null, changed_at: "2026-08-12T09:00:00Z" },
    { prospect_id: "p1", old_status: "ready" as const, new_status: "in_sequence" as const, changed_by: "s1", changed_at: "2026-08-22T14:30:00Z" },
  ],
  meetings: [{ id: "m1", title: "Découverte", starts_at: "2026-09-05T14:00:00Z", status: "pending" as const }],
  staffNameById: new Map([["s1", "William"]]),
};

describe("interactionCategory", () => {
  it("range chaque type d'interaction dans sa catégorie", () => {
    expect(interactionCategory("note")).toBe("note");
    expect(interactionCategory("call")).toBe("call");
    expect(interactionCategory("meeting")).toBe("meeting");
    expect(interactionCategory("linkedin_request_sent")).toBe("linkedin");
    expect(interactionCategory("email_replied")).toBe("email");
    expect(interactionCategory("email_bounced")).toBe("email");
  });
});

describe("buildRecordTimeline", () => {
  const events = buildRecordTimeline(input);

  it("fusionne tout, du plus récent au plus ancien", () => {
    expect(events.map((e) => e.id)).toEqual([
      "meeting-m1",
      "interaction-i2",
      "interaction-i3",
      "interaction-i1",
      "status-p1-2026-08-22T14:30:00Z-1",
      "status-p1-2026-08-12T09:00:00Z-0",
    ]);
  });

  it("donne l'origine : membre de l'équipe, Automatique ou Agenda", () => {
    expect(events.find((e) => e.id === "interaction-i2")?.origin).toBe("William");
    expect(events.find((e) => e.id === "interaction-i1")?.origin).toBe("Automatique");
    expect(events.find((e) => e.id === "meeting-m1")?.origin).toBe("Agenda");
    const anonymousNote = buildRecordTimeline({
      ...input,
      interactions: [{ id: "n1", prospect_id: "p1", type: "note", subject: null, content: "x", occurred_at: "2026-09-01T00:00:00Z", created_by: null }],
    }).find((e) => e.id === "interaction-n1");
    expect(anonymousNote?.origin).toBe("Saisie manuelle");
  });

  it("libelle la création et les changements de statut", () => {
    expect(events.at(-1)?.title).toBe("Fiche créée · À enrichir");
    expect(events.find((e) => e.id.startsWith("status-p1-2026-08-22"))?.title).toBe("Statut : Prêt → En séquence");
  });

  it("signale un rendez-vous à valider", () => {
    const m = events.find((e) => e.id === "meeting-m1")!;
    expect(m.title).toBe("Rendez-vous à valider");
    expect(m.detail).toBe("Découverte");
  });

  it("filtre et compte par catégorie", () => {
    expect(filterRecordTimeline(events, "all")).toHaveLength(6);
    expect(filterRecordTimeline(events, "system").map((e) => e.category)).toEqual(["system", "system"]);
    expect(countRecordTimeline(events)).toEqual({ note: 0, email: 1, call: 1, meeting: 1, linkedin: 1, system: 2 });
  });
});

describe("contact concerné", () => {
  it("absent par défaut (fiche contact)", () => {
    expect(buildRecordTimeline(input).every((e) => e.about === null)).toBe(true);
  });
  it("renseigné quand la fiche regroupe plusieurs contacts (fiche entreprise)", () => {
    const events = buildRecordTimeline({ ...input, contactNameByProspectId: new Map([["p1", "Sophie Lambert"]]) });
    expect(events.find((e) => e.id === "interaction-i1")?.about).toBe("Sophie Lambert");
    expect(events.find((e) => e.id.startsWith("status-"))?.about).toBe("Sophie Lambert");
    expect(events.find((e) => e.id === "meeting-m1")?.about).toBeNull();
  });
});

describe("formatTimelineDate", () => {
  it("date seule : pas d'heure", () => {
    expect(formatTimelineDate("2026-08-15")).toBe("15 août");
  });
  it("horodatage : date et heure de Paris", () => {
    expect(formatTimelineDate("2026-08-15T10:00:00Z")).toBe("15 août, 12:00");
  });
});

describe("groupRecordTimelineByMonth", () => {
  it("regroupe par mois en gardant l'ordre", () => {
    const groups = groupRecordTimelineByMonth(buildRecordTimeline(input));
    expect(groups.map((g) => [g.label, g.events.length])).toEqual([
      ["septembre 2026", 2],
      ["août 2026", 4],
    ]);
  });

  it("liste vide -> aucun groupe", () => {
    expect(groupRecordTimelineByMonth([])).toEqual([]);
  });
});

describe("currentStatusSince", () => {
  it("renvoie le dernier changement de statut", () => {
    expect(currentStatusSince(input.statusHistory)).toBe("2026-08-22T14:30:00Z");
  });
  it("null sans historique", () => {
    expect(currentStatusSince([])).toBeNull();
  });
});
