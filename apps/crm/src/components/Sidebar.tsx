import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "../lib/cn";
import { useSidebarCounts } from "../hooks/useSidebarCounts";
import { isNavItemActive } from "../lib/sidebarNav";

interface NavLink {
  to: string;
  label: string;
}

interface NavGroup {
  label: string;
  items: NavLink[];
}

type NavEntry = NavLink | NavGroup;

function isGroup(entry: NavEntry): entry is NavGroup {
  return "items" in entry;
}

/**
 * Groupes repris de l'architecture de nav du mockup "Relais" (Pilotage/
 * Prospection/Marketing/Données & réglages) — notre CRM a des objets que
 * le mockup n'a pas (Entreprises/Opportunités/Tâches en plus des
 * Contacts/Pipeline) : tous rejoignent "Prospection", le groupe le plus
 * proche en esprit. Ajustable si Loïc préfère un autre découpage.
 *
 * Refonte « objets » (2026-12-10) : l'entrée « Prospects » devient
 * « Contacts » + « Entreprises » (les deux onglets de l'écran unifié), pour
 * nommer les objets dont on ouvre les fiches à 3 zones.
 */
const NAV_ENTRIES: NavEntry[] = [
  {
    label: "Pilotage",
    items: [
      { to: "/dashboard", label: "Tableau de bord" },
      { to: "/reporting", label: "Reporting" },
    ],
  },
  {
    label: "Prospection",
    items: [
      { to: "/", label: "Contacts" },
      { to: "/?view=companies", label: "Entreprises" },
      { to: "/opportunities", label: "Opportunités" },
      { to: "/tasks", label: "Tâches" },
      { to: "/lists", label: "Segments" },
    ],
  },
  {
    label: "Marketing",
    items: [
      { to: "/automations", label: "Automatisations" },
      { to: "/campaigns", label: "Campagnes" },
      { to: "/forms-meetings", label: "Formulaires et rendez-vous" },
    ],
  },
  {
    label: "Données & réglages",
    items: [
      { to: "/settings/calendar", label: "Mon calendrier" },
      { to: "/settings/custom-fields", label: "Réglages" },
      { to: "/integrations", label: "Intégrations API" },
      { to: "/enrichment-mapping", label: "Mapping enrichissement" },
      { to: "/settings/help", label: "Aide" },
    ],
  },
];

function findActiveGroup(pathname: string, search: string): NavGroup | undefined {
  return NAV_ENTRIES.find((e): e is NavGroup => isGroup(e) && e.items.some((i) => isNavItemActive(i.to, pathname, search)));
}

function NavItem({
  to,
  label,
  active,
  badge,
}: {
  to: string;
  label: string;
  active: boolean;
  badge?: string | number | null;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-2.5 rounded-[10px] px-3 py-2 font-body text-sm",
        active ? "bg-white/10 font-semibold text-sidebar-foreground" : "text-sidebar-foreground/75 hover:bg-white/5 hover:text-sidebar-foreground",
      )}
    >
      <span aria-hidden className={cn("h-2 w-2 shrink-0 rounded-full", active ? "bg-brand" : "bg-transparent")} />
      <span className="flex-1 truncate">{label}</span>
      {badge != null && <span className="shrink-0 text-xs tabular-nums opacity-55">{badge}</span>}
    </Link>
  );
}

/**
 * Logo texte "Closento" avec le soulignement corail tracé à la main de la
 * DA Closento (même tracé que la page de présentation de l'offre).
 */
export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-block font-heading text-[26px] font-bold leading-none tracking-tight", className)}>
      Closento
      <svg
        viewBox="0 0 400 30"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute -bottom-2 left-[1%] h-2 w-[98%] overflow-visible"
      >
        <path d="M6 20 Q120 6 220 14 T394 10" fill="none" stroke="hsl(var(--brand))" strokeWidth={14} strokeLinecap="round" />
      </svg>
    </span>
  );
}

/**
 * Navigation latérale gauche (S28, restylée S29 façon "Relais", puis DA Closento le 2026-12-10) — panneau
 * "encre" toujours foncé, indépendamment du thème clair/sombre (comme le
 * mockup). Un groupe s'ouvre automatiquement si une de ses routes est
 * active (utile après un lien direct/retour navigateur), sans jamais se
 * refermer tout seul ensuite — l'utilisateur garde la main.
 */
export function Sidebar() {
  const location = useLocation();
  const counts = useSidebarCounts();
  const badgeByPath: Record<string, string | number | null> = {
    "/": counts.contacts,
    "/?view=companies": counts.companies,
    "/opportunities": counts.opportunities,
    "/tasks": counts.tasks,
    "/lists": counts.lists,
    "/integrations": counts.integrations,
  };
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    const active = findActiveGroup(location.pathname, location.search);
    if (active) initial.add(active.label);
    return initial;
  });

  useEffect(() => {
    const active = findActiveGroup(location.pathname, location.search);
    if (!active) return;
    setOpenGroups((prev) => (prev.has(active.label) ? prev : new Set(prev).add(active.label)));
  }, [location.pathname, location.search]);

  function toggleGroup(label: string) {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  return (
    <aside className="flex w-60 shrink-0 flex-col overflow-hidden bg-sidebar text-sidebar-foreground print:hidden">
      <div className="px-6 pb-5 pt-7">
        <BrandWordmark />
        <div className="mt-3.5 text-xs text-sidebar-foreground/65">CRM de la régie</div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-3">
        {NAV_ENTRIES.map((entry) => {
          if (!isGroup(entry)) return null;
          const open = openGroups.has(entry.label);
          return (
            <div key={entry.label} className="mb-3.5">
              <button
                type="button"
                onClick={() => toggleGroup(entry.label)}
                aria-expanded={open}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60 hover:text-sidebar-foreground/90"
              >
                {entry.label}
                <span aria-hidden className={cn("transition-transform", open && "rotate-90")}>›</span>
              </button>
              {open && (
                <div className="mt-0.5 space-y-0.5">
                  {entry.items.map((item) => (
                    <NavItem
                      key={item.to}
                      to={item.to}
                      label={item.label}
                      active={isNavItemActive(item.to, location.pathname, location.search)}
                      badge={badgeByPath[item.to] ?? null}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="flex flex-col gap-1.5 border-t border-white/10 px-6 py-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
          Crédits d'enrichissement
        </span>
        <span className="text-xs text-sidebar-foreground/70">
          Suivi non disponible pour l'instant
        </span>
      </div>
    </aside>
  );
}
