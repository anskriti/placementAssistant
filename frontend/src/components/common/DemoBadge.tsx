import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoBadgeProps {
  label?: string;
  className?: string;
}

export function DemoBadge({
  label = "Demonstration mode · Sample data",
  className,
}: DemoBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[#E0D3BC] bg-bronze-soft px-2.5 py-1 text-[11px] font-medium text-bronze-dark",
        className
      )}
    >
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

interface DemoBannerProps {
  title?: string;
  description: string;
  className?: string;
}

export function DemoBanner({
  title = "Frontend Demonstration Data",
  description,
  className,
}: DemoBannerProps) {
  return (
    <div
      role="note"
      className={cn(
        "flex flex-col gap-1.5 rounded-2xl border border-[#E0D3BC] bg-bronze-soft/75 px-4 py-3 text-sm text-bronze-dark sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" aria-hidden="true" />
        <p className="leading-snug">
          <strong className="font-semibold text-forest">{title}:</strong>{" "}
          <span className="text-ink/80">{description}</span>
        </p>
      </div>
    </div>
  );
}
