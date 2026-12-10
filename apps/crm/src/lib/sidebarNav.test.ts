import { describe, expect, it } from "vitest";
import { isNavItemActive } from "./sidebarNav";

describe("isNavItemActive", () => {
  it("Contacts : écran unifié hors onglet Entreprises, et fiches contact", () => {
    expect(isNavItemActive("/", "/", "")).toBe(true);
    expect(isNavItemActive("/", "/", "?view=kanban")).toBe(true);
    expect(isNavItemActive("/", "/", "?view=companies")).toBe(false);
    expect(isNavItemActive("/", "/contacts/c1", "")).toBe(true);
    expect(isNavItemActive("/", "/companies/co1", "")).toBe(false);
  });

  it("Entreprises : onglet Entreprises et fiches entreprise", () => {
    expect(isNavItemActive("/?view=companies", "/", "?view=companies&status=ready")).toBe(true);
    expect(isNavItemActive("/?view=companies", "/", "")).toBe(false);
    expect(isNavItemActive("/?view=companies", "/companies/co1", "")).toBe(true);
  });

  it("autres entrées : page et fiches de l'objet, sans faux positif de préfixe", () => {
    expect(isNavItemActive("/opportunities", "/opportunities", "")).toBe(true);
    expect(isNavItemActive("/opportunities", "/opportunities/d1", "")).toBe(true);
    expect(isNavItemActive("/tasks", "/tasks-archive", "")).toBe(false);
    expect(isNavItemActive("/dashboard", "/", "")).toBe(false);
  });
});
