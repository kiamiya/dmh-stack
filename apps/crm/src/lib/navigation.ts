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
 * Refonte « objets » (2026-12-10) : depuis la liste Prospects, un prospect
 * s'ouvre sur la fiche contact à 3 zones. Repli sur l'ancien panneau latéral
 * seulement si le prospect n'est rattaché à aucun contact.
 */
export function prospectRecordLink(
  prospect: { id: string; contact_id: string | null },
  currentLocation: Location,
): { to: string; state?: { backgroundLocation: Location } } {
  if (prospect.contact_id) return { to: `/contacts/${prospect.contact_id}` };
  return { to: `/prospects/${prospect.id}`, state: openProspectLinkState(currentLocation) };
}
