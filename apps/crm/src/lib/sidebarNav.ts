/**
 * Refonte « objets » (2026-12-10) — le menu latéral liste les objets du CRM
 * (Contacts, Entreprises, Opportunités…). Contacts et Entreprises sont les
 * deux onglets de l'écran unifié `/` (`?view=companies` pour les
 * entreprises) ; chaque entrée reste active sur les fiches de son objet
 * (`/contacts/:id`, `/companies/:id`, `/opportunities/:id`). Pur.
 */
export function isNavItemActive(to: string, pathname: string, search: string): boolean {
  const [toPath = "/", toQuery = ""] = to.split("?");
  const view = new URLSearchParams(search).get("view");
  const toView = new URLSearchParams(toQuery).get("view");

  if (toPath === "/") {
    if (toView === "companies") return (pathname === "/" && view === "companies") || pathname.startsWith("/companies/");
    return (pathname === "/" && view !== "companies") || pathname.startsWith("/contacts/");
  }
  return pathname === toPath || pathname.startsWith(`${toPath}/`);
}
