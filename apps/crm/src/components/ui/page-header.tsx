import type { ReactNode } from "react";

export interface PageHeaderProps {
  /** Petit libellé en majuscules au-dessus du titre — contexte de l'écran (S29 ; corail foncé depuis la DA Closento). */
  kicker: string;
  title: string;
  /** Actions alignées à droite (boutons, bascules de vue) — même ligne que le titre. */
  actions?: ReactNode;
}

export function PageHeader({ kicker, title, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-brand-strong">{kicker}</span>
        <h1 className="text-3xl leading-tight text-foreground md:text-4xl">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
