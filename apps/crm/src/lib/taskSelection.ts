/**
 * Sélection multiple de la liste Tâches (suppression groupée). La sélection
 * ne garde que des tâches visibles : changer de vue ou de filtre retire les
 * tâches masquées, pour ne jamais supprimer ce qu'on ne voit pas.
 */

export function toggleSelected(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/** Case « tout » : tout sélectionner si au moins une tâche visible ne l'est pas, sinon tout désélectionner. */
export function toggleAllSelected(selected: ReadonlySet<string>, visibleIds: string[]): Set<string> {
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id));
  return allSelected ? new Set() : new Set(visibleIds);
}

export type SelectAllState = "none" | "some" | "all";

export function selectAllState(selected: ReadonlySet<string>, visibleIds: string[]): SelectAllState {
  const count = visibleIds.filter((id) => selected.has(id)).length;
  if (count === 0) return "none";
  return count === visibleIds.length ? "all" : "some";
}

/** Retire de la sélection les tâches qui ne sont plus visibles (même objet si rien ne change, pour éviter un rendu). */
export function pruneSelection(selected: ReadonlySet<string>, visibleIds: string[]): ReadonlySet<string> {
  const visible = new Set(visibleIds);
  const kept = [...selected].filter((id) => visible.has(id));
  return kept.length === selected.size ? selected : new Set(kept);
}

/** Message de fin de suppression, y compris quand la base en a refusé une partie (droits). */
export function deletionMessage(requested: number, deleted: number): { text: string; ok: boolean } {
  const plural = (n: number) => (n > 1 ? "s" : "");
  if (deleted === requested) return { text: `${deleted} tâche${plural(deleted)} supprimée${plural(deleted)}.`, ok: true };
  return {
    text: `${deleted} tâche${plural(deleted)} supprimée${plural(deleted)} sur ${requested} : les autres ne sont pas modifiables avec votre compte.`,
    ok: false,
  };
}
