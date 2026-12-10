import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { BlueprintCorners } from "./blueprint-corners";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Héritage du design "Relais" (S29, repères d'angle) : sans effet visuel depuis la DA Closento, gardé pour les appelants existants. */
  blueprint?: boolean;
}

export function Card({ className, blueprint, children, ...props }: CardProps) {
  return (
    <div className={cn("rounded-lg border border-border bg-card text-card-foreground", blueprint && "blueprint", className)} {...props}>
      {blueprint && <BlueprintCorners />}
      {children}
    </div>
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("border-b border-border px-5 py-4", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("font-heading text-lg font-bold text-foreground", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}
