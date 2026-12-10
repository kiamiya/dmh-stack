import type { InteractionType, ProspectStatus } from "@dmh/types";
import { getStatusLabel } from "./status";
import { getInteractionTypeLabel } from "./interactionLabels";

export interface TimelineInteraction {
  id: string;
  prospect_id: string;
  type: InteractionType;
  subject: string | null;
  content: string | null;
  occurred_at: string;
  created_by: string | null;
}

export interface TimelineStatusChange {
  prospect_id: string;
  old_status: ProspectStatus | null;
  new_status: ProspectStatus;
  changed_by: string | null;
  changed_at: string;
}

export interface TimelineMeeting {
  id: string;
  title: string;
  starts_at: string;
  /** S39 : une demande prise en ligne non encore acceptée est signalée « à valider ». */
  status?: "pending" | "confirmed";
}

/**
 * Refonte « objets » (2026-12-10) — zone 2 d'une fiche : historique unifié
 * (remplace `companyTimeline.ts` de S38-8, désormais commun à toutes les fiches).
 * Fusionne les échanges (e-mails, appels, notes, LinkedIn), les rendez-vous
 * et les événements système (changements de statut) d'un objet, du plus
 * récent au plus ancien, chacun rangé dans une catégorie filtrable. Pur.
 */
export type RecordTimelineCategory = "note" | "email" | "call" | "meeting" | "linkedin" | "system";

export interface RecordTimelineEvent {
  id: string;
  at: string;
  category: RecordTimelineCategory;
  title: string;
  detail: string | null;
  /** Qui ou quoi en est à l'origine : membre de l'équipe, ou "Automatique". */
  origin: string;
  /** Contact concerné, quand la fiche regroupe plusieurs contacts (fiche entreprise). */
  about: string | null;
}

export interface RecordTimelineInput {
  interactions: TimelineInteraction[];
  statusHistory: TimelineStatusChange[];
  meetings: TimelineMeeting[];
  staffNameById: Map<string, string>;
  /** Optionnel : nom du contact de chaque prospect, pour une fiche qui en regroupe plusieurs. */
  contactNameByProspectId?: Map<string, string>;
}

export const RECORD_TIMELINE_CATEGORIES: Array<{ value: RecordTimelineCategory; label: string }> = [
  { value: "note", label: "Notes" },
  { value: "email", label: "E-mails" },
  { value: "call", label: "Appels" },
  { value: "meeting", label: "Réunions" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "system", label: "Système" },
];

/** Pure : catégorie d'un type d'interaction. */
export function interactionCategory(type: InteractionType): RecordTimelineCategory {
  if (type === "note") return "note";
  if (type === "call") return "call";
  if (type === "meeting") return "meeting";
  if (type.startsWith("linkedin_")) return "linkedin";
  return "email";
}

const MANUAL_TYPES = new Set<InteractionType>(["note", "call", "meeting"]);

export function buildRecordTimeline(input: RecordTimelineInput): RecordTimelineEvent[] {
  const staffName = (id: string | null) => (id ? (input.staffNameById.get(id) ?? null) : null);
  const about = (prospectId: string) => input.contactNameByProspectId?.get(prospectId) ?? null;
  const events: RecordTimelineEvent[] = [];

  for (const i of input.interactions) {
    events.push({
      id: `interaction-${i.id}`,
      at: i.occurred_at,
      category: interactionCategory(i.type),
      title: getInteractionTypeLabel(i.type),
      detail: [i.subject, i.content].filter(Boolean).join(" — ") || null,
      // Une note ou un appel est toujours saisi à la main, même quand l'auteur n'est pas un membre connu.
      origin: staffName(i.created_by) ?? (MANUAL_TYPES.has(i.type) ? "Saisie manuelle" : "Automatique"),
      about: about(i.prospect_id),
    });
  }

  input.statusHistory.forEach((s, index) => {
    events.push({
      id: `status-${s.prospect_id}-${s.changed_at}-${index}`,
      at: s.changed_at,
      category: "system",
      title: s.old_status
        ? `Statut : ${getStatusLabel(s.old_status)} → ${getStatusLabel(s.new_status)}`
        : `Fiche créée · ${getStatusLabel(s.new_status)}`,
      detail: null,
      origin: staffName(s.changed_by) ?? "Automatique",
      about: about(s.prospect_id),
    });
  });

  for (const m of input.meetings) {
    events.push({
      id: `meeting-${m.id}`,
      at: m.starts_at,
      category: "meeting",
      title: m.status === "pending" ? "Rendez-vous à valider" : "Rendez-vous",
      detail: m.title,
      origin: "Agenda",
      about: null,
    });
  }

  return events.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
}

/** Pure : filtre par catégorie ("all" = tout). */
export function filterRecordTimeline(
  events: RecordTimelineEvent[],
  category: RecordTimelineCategory | "all",
): RecordTimelineEvent[] {
  return category === "all" ? events : events.filter((e) => e.category === category);
}

/** Pure : nombre d'événements par catégorie (toutes les catégories présentes, à 0 si vide). */
export function countRecordTimeline(events: RecordTimelineEvent[]): Record<RecordTimelineCategory, number> {
  const counts: Record<RecordTimelineCategory, number> = { note: 0, email: 0, call: 0, meeting: 0, linkedin: 0, system: 0 };
  for (const e of events) counts[e.category] += 1;
  return counts;
}

const MONTH_FORMAT = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "Europe/Paris" });

/** Pure : regroupe des événements (déjà triés) par mois, libellé « août 2026 », ordre conservé. */
export function groupRecordTimelineByMonth(events: RecordTimelineEvent[]): Array<{ label: string; events: RecordTimelineEvent[] }> {
  const groups: Array<{ label: string; events: RecordTimelineEvent[] }> = [];
  for (const e of events) {
    const label = MONTH_FORMAT.format(new Date(e.at));
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.events.push(e);
    else groups.push({ label, events: [e] });
  }
  return groups;
}

/** Pure : date d'entrée dans le statut actuel (dernier changement de statut), ou null. */
export function currentStatusSince(history: TimelineStatusChange[]): string | null {
  let latest: string | null = null;
  for (const s of history) if (!latest || s.changed_at > latest) latest = s.changed_at;
  return latest;
}

const EVENT_DATE_TIME = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});
const EVENT_DATE_ONLY = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

/**
 * Pure : date d'un événement d'historique. Une date sans heure (ex.
 * `deals.signed_at`, colonne `date`) s'affiche sans heure, plutôt qu'avec
 * un « 02:00 » trompeur issu du fuseau.
 */
export function formatTimelineDate(at: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(at) ? EVENT_DATE_ONLY.format(new Date(at)) : EVENT_DATE_TIME.format(new Date(at));
}
