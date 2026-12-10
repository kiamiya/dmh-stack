/**
 * Ancien décor "plan technique" (S29, design "Relais") : 4 repères d'angle.
 * La direction "Closento" (2026-12-10) n'en a plus — le composant ne rend
 * rien, et la prop `blueprint` de `Button`/`Card` signale désormais une
 * mise en avant (voir ces composants). Gardé pour ne pas toucher les
 * appelants existants.
 */
export function BlueprintCorners() {
  return null;
}
