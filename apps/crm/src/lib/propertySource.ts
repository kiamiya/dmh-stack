import type { FieldProvenanceGroup } from "./fieldProvenance";

/**
 * Refonte « objets » (2026-12-10) — zone 1 d'une fiche : chaque propriété
 * affiche l'origine de sa valeur.
 *   manual     saisie à la main dans le CRM
 *   enriched   apportée par un fournisseur (import Pharow, Pappers, Dropcontact…)
 *   automatic  posée par une automatisation (statut du pipeline, IA…)
 *   computed   calculée par le CRM (dates, durées, compteurs, scores)
 */
export type PropertySourceKind = "manual" | "enriched" | "automatic" | "computed";

export interface PropertySource {
  kind: PropertySourceKind;
  /** Précision affichée au survol : fournisseur, confiance, âge… */
  detail: string | null;
  /** Plusieurs fournisseurs ont donné des valeurs différentes. */
  conflict?: boolean;
}

export const PROPERTY_SOURCE_META: Record<PropertySourceKind, { letter: string; label: string }> = {
  manual: { letter: "M", label: "Manuelle" },
  enriched: { letter: "E", label: "Enrichie" },
  automatic: { letter: "A", label: "Automatique" },
  computed: { letter: "C", label: "Calculée" },
};

const PROVIDER_LABELS: Record<string, string> = {
  pappers: "Pappers",
  dropcontact: "Dropcontact",
  pharow: "Pharow",
  linkedin: "LinkedIn",
};

export function providerLabel(source: string): string {
  return PROVIDER_LABELS[source] ?? source;
}

/**
 * Pure : origine d'un champ de fiche.
 * 1. un fournisseur a écrit ce champ (table field_provenance) → enrichie, avec fournisseur/confiance/âge ;
 * 2. sinon, la fiche vient d'un import (data_source ≠ manual) → enrichie (« import Pharow ») ;
 * 3. sinon → manuelle.
 */
export function resolveFieldSource(
  field: string,
  ctx: { dataSource: string | null; provenance: FieldProvenanceGroup[] },
): PropertySource {
  const group = ctx.provenance.find((g) => g.field === field);
  const latest = group?.entries[0];
  if (group && latest) {
    const parts = [providerLabel(latest.source)];
    if (latest.confidence != null) parts.push(`confiance ${latest.confidence} %`);
    if (group.ageDays != null) parts.push(group.ageDays === 0 ? "aujourd'hui" : `il y a ${group.ageDays} j`);
    return { kind: "enriched", detail: parts.join(" · "), conflict: group.hasConflict };
  }
  if (ctx.dataSource && ctx.dataSource !== "manual") {
    return { kind: "enriched", detail: `import ${providerLabel(ctx.dataSource)}` };
  }
  return { kind: "manual", detail: null };
}
