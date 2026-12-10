import type { DealStatus } from "@dmh/types";
import type { RecordTimelineEvent } from "./recordTimeline";

/**
 * Refonte « objets » (2026-12-10) — jalons d'une opportunité pour son
 * historique (zone 2). Il n'existe pas de journal des étapes en base : on
 * reconstitue ce qui est daté sur l'opportunité elle-même (création,
 * signature gagnée/perdue). Pur.
 */
export function dealLifecycleEvents(deal: {
  id: string;
  created_at: string;
  signed_at: string | null;
  status: DealStatus;
}): RecordTimelineEvent[] {
  const events: RecordTimelineEvent[] = [
    {
      id: `deal-created-${deal.id}`,
      at: deal.created_at,
      category: "system",
      title: "Opportunité créée",
      detail: null,
      origin: "CRM",
      about: null,
    },
  ];
  if (deal.signed_at && deal.status !== "negotiation") {
    events.push({
      id: `deal-closed-${deal.id}`,
      at: deal.signed_at,
      category: "system",
      title: deal.status === "won" ? "Opportunité gagnée" : "Opportunité perdue",
      detail: null,
      origin: "CRM",
      about: null,
    });
  }
  return events;
}

/** Pure : fusionne plusieurs listes d'événements, du plus récent au plus ancien. */
export function mergeTimelines(...lists: RecordTimelineEvent[][]): RecordTimelineEvent[] {
  return lists.flat().sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
}

/** Pure : montant pondéré par la probabilité (null si probabilité inconnue). */
export function weightedAmount(value: number, probability: number | null): number | null {
  if (probability === null) return null;
  return Math.round((value * probability) / 100);
}

/** Pure : nombre de jours entiers écoulés depuis `from` (jamais négatif). */
export function daysSince(from: string, now: Date = new Date()): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(from).getTime()) / 86_400_000));
}
