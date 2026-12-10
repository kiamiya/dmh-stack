/** Couleurs de fond pour les avatars à initiales — cycle stable par nom (pas de couleur assignée au hasard, pour rester déterministe entre deux rendus). */
const AVATAR_COLORS = [
  // Palette DA Closento (2026-12-10) : bleu doux, corail doux, mur, vert et ocre doux.
  "bg-accent-soft text-blue-900 dark:text-blue-200",
  "bg-brand-soft text-orange-950 dark:text-orange-200",
  "bg-secondary text-foreground",
  "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200",
  "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
] as const;

/** Initiales (1-2 lettres) à partir d'un nom — "Frédéric Vaysse" -> "FV", "Acme" -> "A", "" -> "?". */
export function getInitials(name: string): string {
  // Ignore les mots sans lettre initiale, ex. le suffixe "(démo)" : "Sophie Lambert (démo)" -> "SL".
  const words = name.trim().split(/\s+/).filter(Boolean);
  const lettered = words.filter((w) => /^\p{L}/u.test(w));
  const parts = lettered.length > 0 ? lettered : words;
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

/** Couleur déterministe (même nom -> toujours la même couleur) via un hash simple de la chaîne. */
export function getAvatarColor(name: string): (typeof AVATAR_COLORS)[number] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]!;
}
