import { describe, expect, it } from "vitest";
import { daysSince, dealLifecycleEvents, mergeTimelines, stageChangeEvents, weightedAmount } from "./dealTimeline";

describe("dealLifecycleEvents", () => {
  it("en négociation : seulement la création", () => {
    const events = dealLifecycleEvents({
      id: "d1",
      created_at: "2026-08-01T10:00:00Z",
      signed_at: null,
      status: "negotiation",
    });
    expect(events.map((e) => e.title)).toEqual(["Opportunité créée"]);
    expect(events[0]?.category).toBe("system");
  });

  it("gagnée ou perdue : création + clôture datée", () => {
    const won = dealLifecycleEvents({
      id: "d1",
      created_at: "2026-08-01T10:00:00Z",
      signed_at: "2026-08-15",
      status: "won",
    });
    expect(won.map((e) => [e.title, e.at])).toEqual([
      ["Opportunité créée", "2026-08-01T10:00:00Z"],
      ["Opportunité gagnée", "2026-08-15"],
    ]);
    const lost = dealLifecycleEvents({
      id: "d2",
      created_at: "2026-08-01T10:00:00Z",
      signed_at: "2026-08-05",
      status: "lost",
    });
    expect(lost[1]?.title).toBe("Opportunité perdue");
  });

  it("date de signature absente : pas de jalon de clôture", () => {
    expect(
      dealLifecycleEvents({
        id: "d1",
        created_at: "2026-08-01T10:00:00Z",
        signed_at: null,
        status: "won",
      }),
    ).toHaveLength(1);
  });
});

describe("mergeTimelines", () => {
  it("trie du plus récent au plus ancien", () => {
    const a = dealLifecycleEvents({
      id: "d1",
      created_at: "2026-08-01T10:00:00Z",
      signed_at: "2026-08-15",
      status: "won",
    });
    const b = [
      {
        id: "x",
        at: "2026-08-10T00:00:00Z",
        category: "note" as const,
        title: "Note",
        detail: null,
        origin: "William",
        about: null,
      },
    ];
    expect(mergeTimelines(a, b).map((e) => e.id)).toEqual(["deal-closed-d1", "x", "deal-created-d1"]);
  });
});

describe("weightedAmount", () => {
  it("montant × probabilité, arrondi", () => {
    expect(weightedAmount(20000, 60)).toBe(12000);
    expect(weightedAmount(999, 33)).toBe(330);
  });
  it("probabilité inconnue -> null", () => {
    expect(weightedAmount(20000, null)).toBeNull();
  });
});

describe("daysSince", () => {
  it("jours entiers écoulés, jamais négatif", () => {
    const now = new Date("2026-08-11T12:00:00Z");
    expect(daysSince("2026-08-01T10:00:00Z", now)).toBe(10);
    expect(daysSince("2026-08-12T10:00:00Z", now)).toBe(0);
  });
});

describe("stageChangeEvents", () => {
  const staff = new Map([["staff-1", "William"]]);
  const row = { id: "h1", deal_id: "d1", changed_at: "2026-08-10T09:00:00Z", changed_by: null };

  it("passage d'étape : ancien → nouveau, origine du membre de l'équipe", () => {
    const [e] = stageChangeEvents([{ ...row, old_stage_name: "Découverte", new_stage_name: "Proposition", changed_by: "staff-1" }], staff);
    expect(e).toMatchObject({ id: "stage-h1", category: "system", title: "Étape : Découverte → Proposition", origin: "William" });
  });

  it("étape initiale à la création, origine automatique sans auteur", () => {
    const [e] = stageChangeEvents([{ ...row, old_stage_name: null, new_stage_name: "Découverte" }], staff);
    expect(e?.title).toBe("Étape initiale : Découverte");
    expect(e?.origin).toBe("Automatique");
  });

  it("étape supprimée depuis : libellé de repli", () => {
    const [e] = stageChangeEvents([{ ...row, old_stage_name: "Proposition", new_stage_name: null }], staff);
    expect(e?.title).toBe("Étape : Proposition → aucune");
  });
});
