import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { BlueprintCorners } from "./blueprint-corners";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/85",
        outline: "border border-border bg-card hover:bg-secondary",
        ghost: "hover:bg-secondary",
        accent: "bg-accent text-accent-foreground hover:bg-accent/90",
        /** Action de création mise en avant (corail Closento, texte encre pour le contraste). */
        brand: "bg-brand text-brand-foreground hover:bg-brand/90",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-4 text-xs",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Héritage du design "Relais" (S29, repères d'angle) : sans effet visuel depuis la DA Closento, gardé pour les appelants existants. */
  blueprint?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, blueprint, children, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), blueprint && "blueprint", className)} {...props}>
      {blueprint && <BlueprintCorners />}
      {children}
    </button>
  ),
);
Button.displayName = "Button";
