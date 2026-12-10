import { describe, expect, it } from "vitest";
import { daysSince, dealLifecycleEvents, mergeTimelines, weightedAmount } from "./dealTimeline";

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
