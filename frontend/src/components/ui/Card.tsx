import * as React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "surface" | "ivory" | "eucalyptus" | "olive" | "forest";
  hoverable?: boolean;
}

export function Card({
  className,
  tone = "surface",
  hoverable = false,
  ...props
}: CardProps) {
  const toneClasses = {
    surface: "bg-surface border-olive-border/80 text-ink",
    ivory: "bg-ivory-soft border-olive-border text-ink",
    eucalyptus: "bg-eucalyptus-soft/75 border-eucalyptus/90 text-forest",
    olive: "bg-olive-pale/70 border-olive-border text-forest",
    forest: "bg-forest border-forest-soft text-ivory",
  };

  return (
    <div
      className={cn(
        "rounded-3xl border shadow-[var(--shadow-card)] transition-all duration-300",
        toneClasses[tone],
        hoverable &&
          "hover:-translate-y-0.5 hover:border-sage/70 hover:shadow-[var(--shadow-lift)]",
        className
      )}
      {...props}
    />
  );
}
