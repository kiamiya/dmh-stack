import { useState } from "react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Avatar } from "../ui/avatar";
import { PROPERTY_SOURCE_META } from "../../lib/propertySource";
import type { PropertySource, PropertySourceKind } from "../../lib/propertySource";
import {
  countRecordTimeline,
  filterRecordTimeline,
  groupRecordTimelineByMonth,
  RECORD_TIMELINE_CATEGORIES,
} from "../../lib/recordTimeline";
import type { RecordTimelineCategory, RecordTimelineEvent } from "../../lib/recordTimeline";

/**
 * Refonte « objets » (2026-12-10) — briques communes à toutes les fiches
 * (contact aujourd'hui ; entreprise, opportunité puis objets ERP ensuite) :
 *   zone 1 Propriétés · zone 2 Historique · zone 3 Associations.
 */

export function RecordLayout({ properties, history, associations }: { properties: ReactNode; history: ReactNode; associations: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(300px,360px)_minmax(0,1fr)] 2xl:grid-cols-[minmax(300px,360px)_minmax(0,1fr)_minmax(280px,340px)]">
      <RecordZone label="1 · Propriétés">{properties}</RecordZone>
      <RecordZone label="2 · Historique">{history}</RecordZone>
      <RecordZone label="3 · Associations" className="lg:col-span-2 2xl:col-span-1">
        {associations}
      </RecordZone>
    </div>
  );
}

function RecordZone({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={label.replace(/^\d · /, "")} className={cn("flex min-w-0 flex-col gap-4", className)}>
      <div className="text-xs font-semibold uppercase tracking-wider text-brand-strong">{label}</div>
      {children}
    </section>
  );
}

export interface QuickAction {
  key: string;
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
}

/** Carte d'identité en tête de zone 1 : avatar, nom, sous-titre, pastilles et actions rapides. */
export function RecordIdentityCard({
  name,
  subtitle,
  badges,
  actions,
}: {
  name: string;
  subtitle: ReactNode;
  badges?: ReactNode;
  actions: QuickAction[];
}) {
  return (
    <div className="rounded-[var(--radius)] border border-border bg-card p-5">
      <div className="flex items-center gap-3.5">
        <Avatar name={name} className="h-14 w-14 text-lg" />
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold leading-tight text-foreground">{name}</h1>
          <div className="text-sm text-muted-foreground">{subtitle}</div>
        </div>
      </div>
      {badges && <div className="mt-3.5 flex flex-wrap gap-2">{badges}</div>}
      <div role="toolbar" aria-label="Actions rapides" className="mt-4 grid grid-cols-5 gap-1 text-center text-xs text-muted-foreground">
        {actions.map((a) => (
          <button
            key={a.key}
            type="button"
            onClick={a.onClick}
            disabled={a.disabled}
            title={a.title}
            className="flex flex-col items-center gap-1.5 rounded-lg py-1 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-base text-foreground">
              {a.icon}
            </span>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const SOURCE_BADGE_CLASS: Record<PropertySourceKind, string> = {
  manual: "bg-secondary text-foreground",
  enriched: "bg-accent-soft text-blue-900 dark:text-blue-200",
  automatic: "bg-brand-soft text-orange-950 dark:text-orange-200",
  computed: "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200",
};

export function SourceBadge({ source }: { source: PropertySource }) {
  const meta = PROPERTY_SOURCE_META[source.kind];
  const title = [meta.label, source.detail].filter(Boolean).join(" · ");
  return (
    <span className="flex items-center gap-1">
      {source.conflict && (
        <span title="Plusieurs fournisseurs donnent des valeurs différentes — la plus récente est affichée." className="text-[11px] font-semibold text-warning">
          Conflit
        </span>
      )}
      <span title={title} aria-label={`Origine : ${title}`} className={cn("rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none", SOURCE_BADGE_CLASS[source.kind])}>
        {meta.letter}
      </span>
    </span>
  );
}

/** Légende des pastilles d'origine. */
export function SourceLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1 text-xs text-muted-foreground">
      <span>Origine de la valeur :</span>
      {(Object.keys(PROPERTY_SOURCE_META) as PropertySourceKind[]).map((kind) => (
        <span key={kind} className="flex items-center gap-1">
          <SourceBadge source={{ kind, detail: null }} />
          {PROPERTY_SOURCE_META[kind].label.toLowerCase()}
        </span>
      ))}
    </div>
  );
}

/** Bloc repliable de propriétés (zone 1). */
export function PropertyGroup({ title, action, children, defaultOpen = true }: { title: string; action?: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-[var(--radius)] border border-border bg-card px-5 pb-3">
      <div className="flex items-center justify-between gap-2 py-3.5">
        <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
          <span aria-hidden="true" className={cn("text-xs text-muted-foreground transition-transform", open ? "rotate-90" : "")}>
            ▶
          </span>
          {title}
        </button>
        {action}
      </div>
      {open && <dl className="flex flex-col">{children}</dl>}
    </div>
  );
}

export function PropertyRow({ label, value, source }: { label: string; value: ReactNode; source?: PropertySource }) {
  return (
    <div className="flex flex-col gap-0.5 border-t border-border/60 py-2.5">
      <dt className="flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
        {label}
        {source && <SourceBadge source={source} />}
      </dt>
      <dd className="break-words text-sm text-foreground">{value === null || value === undefined || value === "" ? "—" : value}</dd>
    </div>
  );
}

const CATEGORY_ICON: Record<RecordTimelineCategory, string> = {
  note: "✎",
  email: "✉",
  call: "☏",
  meeting: "▦",
  linkedin: "in",
  system: "→",
};

const CATEGORY_DOT: Record<RecordTimelineCategory, string> = {
  note: "bg-secondary text-foreground",
  email: "bg-accent-soft text-blue-900 dark:text-blue-200",
  call: "bg-brand-soft text-orange-950 dark:text-orange-200",
  meeting: "bg-brand-soft text-orange-950 dark:text-orange-200",
  linkedin: "bg-accent-soft text-blue-900 dark:text-blue-200",
  system: "bg-secondary text-muted-foreground",
};

const DATE_TIME = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

/** Zone 2 : historique filtrable par catégorie, groupé par mois. `composer` = saisie rapide affichée au-dessus. */
export function RecordTimeline({
  events,
  composer,
  emptyText,
  loading,
  error,
}: {
  events: RecordTimelineEvent[];
  composer?: ReactNode;
  emptyText: string;
  loading?: boolean;
  error?: string | null;
}) {
  const [category, setCategory] = useState<RecordTimelineCategory | "all">("all");
  const counts = countRecordTimeline(events);
  const groups = groupRecordTimelineByMonth(filterRecordTimeline(events, category));
  const tabs: Array<{ value: RecordTimelineCategory | "all"; label: string; count: number }> = [
    { value: "all", label: "Tout", count: events.length },
    ...RECORD_TIMELINE_CATEGORIES.map((c) => ({ ...c, count: counts[c.value] })),
  ];

  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius)] border border-border bg-card p-5">
      <div role="tablist" aria-label="Type d'événement" className="flex flex-wrap gap-1 self-start rounded-full bg-secondary p-1">
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={category === t.value}
            onClick={() => setCategory(t.value)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[13px]",
              category === t.value ? "bg-card font-semibold text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label} · {t.count}
          </button>
        ))}
      </div>
      {composer}
      {loading ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        groups.length === 0 && <p className="text-sm text-muted-foreground">{emptyText}</p>
      )}
      {groups.map((g) => (
        <div key={g.label}>
          <h2 className="mb-3 font-heading text-base font-bold capitalize text-foreground">{g.label}</h2>
          <ol className="flex flex-col">
            {g.events.map((e, index) => (
              <li key={e.id} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <span aria-hidden="true" className={cn("flex h-8 w-8 flex-none items-center justify-center rounded-full text-sm font-semibold", CATEGORY_DOT[e.category])}>
                    {CATEGORY_ICON[e.category]}
                  </span>
                  {index < g.events.length - 1 && <span className="my-1 w-0.5 flex-1 bg-secondary" />}
                </div>
                <div className="min-w-0 flex-1 pb-4">
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-0.5">
                    <span className="text-sm font-semibold text-foreground">{e.title}</span>
                    <time dateTime={e.at} className="text-xs text-muted-foreground">
                      {DATE_TIME.format(new Date(e.at))}
                    </time>
                  </div>
                  {e.detail && <p className="mt-0.5 whitespace-pre-line text-sm text-muted-foreground">{e.detail}</p>}
                  <div className="mt-1 text-xs text-muted-foreground/80">{[e.about, e.origin].filter(Boolean).join(" · ")}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** Zone 3 : un type d'objet associé, avec compteur et ajout. */
export function AssociationCard({
  title,
  count,
  action,
  children,
  emptyText,
  footer,
}: {
  title: string;
  count: number;
  action?: ReactNode;
  children?: ReactNode;
  emptyText: string;
  /** Contrôles affichés sous la liste, même vide (ex. lier un objet existant). */
  footer?: ReactNode;
}) {
  return (
    <div className="rounded-[var(--radius)] border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-base font-bold text-foreground">
          {title} · {count}
        </h2>
        {action}
      </div>
      <div className="mt-3 flex flex-col gap-2">{count === 0 ? <p className="text-sm text-muted-foreground">{emptyText}</p> : children}</div>
      {footer && <div className="mt-3 space-y-2 border-t border-border pt-3">{footer}</div>}
    </div>
  );
}
