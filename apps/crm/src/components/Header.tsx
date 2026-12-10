import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CircleDot, Moon, Search, Sun } from "lucide-react";
import { useSession } from "../lib/useSession";
import { supabase } from "../lib/supabase";
import { DropdownMenu, DropdownMenuItem } from "./ui/dropdown-menu";
import { ChangePasswordDialog } from "./ChangePasswordDialog";
import { CreateEntityDialog } from "./CreateEntityDialog";
import { Button } from "./ui/button";
import { useTheme } from "../hooks/useTheme";
import { themeLabel } from "../lib/theme";
import { useTasks } from "../hooks/useTasks";
import { computeTasksDueToday } from "../lib/taskStats";
import { useViewMode } from "../lib/viewMode";
import type { ViewMode } from "../lib/viewMode";
import { useSelectedClient } from "../lib/selectedClient";
import { useClients } from "../hooks/useClients";
import { getInitials } from "../lib/avatar";

const THEME_ICON = { light: Sun, dark: Moon, system: CircleDot } as const;

const VIEW_MODE_OPTIONS: Array<{ value: ViewMode; label: string }> = [
  { value: "sales", label: "Force de vente" },
  { value: "client_portal", label: "Portail client" },
];

export interface HeaderProps {
  /** Ouvre la palette de commandes (Cmd+K) avec cette requête — appelé à chaque frappe dans le champ de recherche visible (S30, le mockup en a un dans le bandeau du haut, jusqu'ici seul le raccourci clavier existait). */
  onSearchInput: (query: string) => void;
}

/**
 * Barre fine au-dessus du contenu — recherche + compte/notifications.
 * La navigation de page est passée dans `Sidebar.tsx` en S28 (disposition
 * façon HubSpot/Brevo : nav à gauche, compte/notifications en haut).
 */
export function Header({ onSearchInput }: HeaderProps) {
  const { session } = useSession();
  const navigate = useNavigate();
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const { theme, cycleTheme } = useTheme();
  const { tasks } = useTasks();
  const dueToday = computeTasksDueToday(tasks);
  const ThemeIcon = THEME_ICON[theme];
  const { viewMode, setViewMode } = useViewMode();
  const { clientId, setClientId } = useSelectedClient();
  const clients = useClients();

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  function handleSearchChange(value: string) {
    setSearchValue(value);
    onSearchInput(value);
  }

  return (
    <header className="bg-background print:hidden">
      <div className="flex flex-wrap items-center gap-3 px-6 pb-1 pt-5">
        <div className="relative w-full max-w-md flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
          <input
            type="text"
            value={searchValue}
            onFocus={() => onSearchInput(searchValue)}
            onChange={(e) => handleSearchChange(e.target.value)}
            onBlur={() => setSearchValue("")}
            placeholder="Rechercher un contact, une société, un SIREN…"
            aria-label="Rechercher"
            className="w-full rounded-full border border-border bg-card py-2.5 pl-11 pr-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-accent"
          />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          title="Filtrer toute la session de travail sur un client DMH"
          aria-label="Client DMH"
          className="h-10 shrink-0 rounded-full border border-border bg-card px-4 text-sm"
        >
          <option value="">Tous les clients</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <div role="group" aria-label="Espace" className="flex shrink-0 rounded-full bg-secondary p-1">
          {VIEW_MODE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setViewMode(opt.value)}
              className={
                opt.value === viewMode
                  ? "whitespace-nowrap rounded-full bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm"
                  : "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Button size="sm" blueprint onClick={() => setCreateOpen(true)} className="shrink-0 whitespace-nowrap">
          + Nouveau
        </Button>

        <DropdownMenu
          align="end"
          trigger={
            <button
              type="button"
              title="Tâches du jour"
              aria-label="Tâches du jour"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-sm text-foreground hover:bg-secondary"
            >
              <Bell className="h-4 w-4" strokeWidth={1.5} />
              {dueToday.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium leading-none text-destructive-foreground">
                  {dueToday.length}
                </span>
              )}
            </button>
          }
        >
          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Tâches du jour</div>
          {dueToday.length === 0 && (
            <div className="px-2 py-1.5 text-sm text-muted-foreground">Rien de prévu aujourd'hui.</div>
          )}
          {dueToday.map((t) => (
            <div key={t.id} className="truncate px-2 py-1.5 text-sm text-foreground">
              {t.title}
            </div>
          ))}
          <DropdownMenuItem onClick={() => navigate("/tasks")}>Voir toutes les tâches →</DropdownMenuItem>
        </DropdownMenu>

        <button
          type="button"
          onClick={cycleTheme}
          title={`Thème : ${themeLabel(theme)} (cliquer pour changer)`}
          aria-label={`Thème : ${themeLabel(theme)}`}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-secondary"
        >
          <ThemeIcon className="h-4 w-4" strokeWidth={1.5} />
        </button>
        {session?.user.email && (
          <DropdownMenu
            align="end"
            trigger={
              <button
                type="button"
                title={session.user.email}
                aria-label={session.user.email}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-semibold text-accent-foreground hover:bg-accent/90"
              >
                {getInitials(session.user.email)}
              </button>
            }
          >
            <DropdownMenuItem onClick={() => setChangePasswordOpen(true)}>
              Changer le mot de passe
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>Déconnexion</DropdownMenuItem>
          </DropdownMenu>
        )}
        </div>
      </div>
      <ChangePasswordDialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen} />
      <CreateEntityDialog open={createOpen} onOpenChange={setCreateOpen} />
    </header>
  );
}
