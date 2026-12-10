import { describe, expect, it } from "vitest";
import { PROPERTY_SOURCE_META, providerLabel, resolveFieldSource } from "./propertySource";
import { groupFieldProvenance } from "./fieldProvenance";

const now = new Date("2026-08-20T12:00:00Z");
const provenance = groupFieldProvenance(
  [
    { id: "1", entity_type: "contact", entity_id: "c1", field_name: "email", source: "dropcontact", value: "a@b.fr", confidence: 92, updated_at: "2026-08-14T09:00:00Z" },
    { id: "2", entity_type: "company", entity_id: "co1", field_name: "siren", source: "pappers", value: "1", confidence: null, updated_at: "2026-08-20T08:00:00Z" },
    { id: "3", entity_type: "company", entity_id: "co1", field_name: "siren", source: "pharow", value: "2", confidence: null, updated_at: "2026-08-01T08:00:00Z" },
  ],
  now,
);

describe("resolveFieldSource", () => {
  it("champ écrit par un fournisseur -> enrichi avec fournisseur, confiance et âge", () => {
    expect(resolveFieldSource("email", { dataSource: "manual", provenance })).toEqual({
      kind: "enriched",
      detail: "Dropcontact · confiance 92 % · il y a 6 j",
      conflict: false,
    });
  });

  it("signale un conflit entre fournisseurs et affiche le plus récent", () => {
    expect(resolveFieldSource("siren", { dataSource: null, provenance })).toEqual({
      kind: "enriched",
      detail: "Pappers · aujourd'hui",
      conflict: true,
    });
  });

  it("fiche importée sans trace de champ -> enrichie par l'import", () => {
    expect(resolveFieldSource("job_title", { dataSource: "pharow", provenance })).toEqual({ kind: "enriched", detail: "import Pharow" });
  });

  it("fiche saisie à la main -> manuelle", () => {
    expect(resolveFieldSource("job_title", { dataSource: "manual", provenance: [] })).toEqual({ kind: "manual", detail: null });
    expect(resolveFieldSource("job_title", { dataSource: null, provenance: [] })).toEqual({ kind: "manual", detail: null });
  });
});

describe("libellés", () => {
  it("chaque origine a une lettre unique", () => {
    const letters = Object.values(PROPERTY_SOURCE_META).map((m) => m.letter);
    expect(new Set(letters).size).toBe(letters.length);
  });
  it("fournisseur inconnu -> code brut", () => {
    expect(providerLabel("pappers")).toBe("Pappers");
    expect(providerLabel("kaspr")).toBe("kaspr");
  });
});
