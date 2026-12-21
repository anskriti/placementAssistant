"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "bronze" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      primary:
        "bg-forest text-ivory hover:bg-forest-deep active:scale-[0.98] shadow-[0_6px_18px_-8px_rgba(38,60,50,0.45)] border border-forest",
      secondary:
        "bg-eucalyptus-soft text-forest hover:bg-eucalyptus/80 active:scale-[0.98] border border-eucalyptus",
      outline:
        "bg-surface/90 text-forest border border-olive-border hover:border-sage hover:bg-ivory-soft active:scale-[0.98]",
      ghost:
        "bg-transparent text-ink hover:bg-ivory-deep hover:text-forest border border-transparent",
      bronze:
        "bg-bronze text-surface hover:bg-bronze-dark active:scale-[0.98] border border-bronze shadow-[0_6px_16px_-8px_rgba(165,143,106,0.55)]",
      danger:
        "bg-status-missing-bg text-status-missing border border-[#E2C6C0] hover:bg-[#EBD6D1] active:scale-[0.98]",
    };

    const sizeClasses = {
      sm: "h-9 px-3.5 text-xs font-medium rounded-xl gap-1.5",
      md: "h-10 px-4.5 text-sm font-medium rounded-xl gap-2",
      lg: "h-12 px-6 text-[15px] font-medium rounded-2xl gap-2.5",
      icon: "h-9 w-9 rounded-xl p-0",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 focus-olive cursor-pointer disabled:cursor-not-allowed disabled:opacity-55",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
