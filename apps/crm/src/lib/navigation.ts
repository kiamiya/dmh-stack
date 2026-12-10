import type { Location } from "react-router-dom";

/**
 * State à passer à un `<Link>`/`navigate()` vers une fiche prospect pour
 * qu'elle s'ouvre en panneau latéral par-dessus la page actuelle plutôt
 * qu'en navigation plein écran — voir App.tsx (pattern background-location
 * de React Router) et ProspectDetailPanel.tsx.
 */
export function openProspectLinkState(currentLocation: Location) {
  return { backgroundLocation: currentLocation };
}

/**
 * Refonte « objets » (2026-12-10) : un prospect s'ouvre sur une fiche à 3
 * zones — fiche contact par défaut, fiche entreprise quand le lien affiche le
 * nom de l'entreprise (tableau de bord). Repli sur l'autre fiche, puis sur
 * l'ancien panneau latéral si le prospect n'est rattaché à rien.
 */
export function prospectRecordLink(
  prospect: { id: string; contact_id: string | null; company_id?: string | null },
  currentLocation: Location,
  prefer: "contact" | "company" = "contact",
): { to: string; state?: { backgroundLocation: Location } } {
  const contact = prospect.contact_id ? `/contacts/${prospect.contact_id}` : null;
  const company = prospect.company_id ? `/companies/${prospect.company_id}` : null;
  const to = prefer === "company" ? (company ?? contact) : (contact ?? company);
  if (to) return { to };
  return { to: `/prospects/${prospect.id}`, state: openProspectLinkState(currentLocation) };
}
