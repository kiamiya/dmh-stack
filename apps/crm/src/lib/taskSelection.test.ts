import { describe, expect, it } from "vitest";
import { deletionMessage, pruneSelection, selectAllState, toggleAllSelected, toggleSelected } from "./taskSelection";

describe("sélection des tâches", () => {
  it("coche et décoche une tâche sans modifier l'ensemble d'origine", () => {
    const base = new Set(["a"]);
    expect([...toggleSelected(base, "b")]).toEqual(["a", "b"]);
    expect([...toggleSelected(base, "a")]).toEqual([]);
    expect([...base]).toEqual(["a"]);
  });

  it("case « tout » : sélectionne les visibles, ou vide si tout est déjà coché", () => {
    expect([...toggleAllSelected(new Set(["a"]), ["a", "b"])]).toEqual(["a", "b"]);
    expect([...toggleAllSelected(new Set(["a", "b"]), ["a", "b"])]).toEqual([]);
    expect([...toggleAllSelected(new Set(), [])]).toEqual([]);
  });

  it("état de la case « tout »", () => {
    expect(selectAllState(new Set(), ["a"])).toBe("none");
    expect(selectAllState(new Set(["a"]), ["a", "b"])).toBe("some");
    expect(selectAllState(new Set(["a", "b"]), ["a", "b"])).toBe("all");
    expect(selectAllState(new Set(["z"]), [])).toBe("none");
  });

  it("retire les tâches masquées par un filtre, garde le même objet sinon", () => {
    const s = new Set(["a", "b"]);
    expect([...pruneSelection(s, ["a", "c"])]).toEqual(["a"]);
    expect(pruneSelection(s, ["a", "b", "c"])).toBe(s);
  });

  it("message de suppression, complète ou partielle", () => {
    expect(deletionMessage(1, 1)).toEqual({ text: "1 tâche supprimée.", ok: true });
    expect(deletionMessage(3, 3).text).toBe("3 tâches supprimées.");
    expect(deletionMessage(3, 1)).toEqual({ text: "1 tâche supprimée sur 3 : les autres ne sont pas modifiables avec votre compte.", ok: false });
  });
});
