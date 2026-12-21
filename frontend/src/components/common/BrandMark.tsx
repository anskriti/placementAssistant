import { cn } from "@/lib/utils";

interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  iconOnly?: boolean;
  tone?: "dark" | "light";
  className?: string;
}

export function BrandMark({
  size = "md",
  showTagline = false,
  iconOnly = false,
  tone = "dark",
  className,
}: BrandMarkProps) {
  const boxClass =
    size === "sm"
      ? "h-8 w-8 rounded-lg"
      : size === "lg"
        ? "h-11 w-11 rounded-2xl"
        : "h-9 w-9 rounded-xl";

  const iconClass =
    size === "sm" ? "h-4.5 w-4.5" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  const wordmarkClass =
    size === "lg"
      ? "text-[17px] tracking-[0.16em]"
      : size === "sm"
        ? "text-[12.5px] tracking-[0.13em]"
        : "text-[14px] tracking-[0.15em]";

  return (
    <div
      className={cn("inline-flex items-center gap-2.5 select-none", className)}
      aria-label="KARMAKHETRA"
    >
      {/* Architectural Geometric "K" Monogram — Ambition Meeting Opportunity */}
      <span
        className={cn(
          "relative inline-flex items-center justify-center shrink-0 shadow-sm",
          tone === "dark"
            ? "bg-forest text-ivory ring-1 ring-forest-soft/30"
            : "bg-ivory text-forest ring-1 ring-eucalyptus/40",
          boxClass
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={iconClass}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer subtle frame diamond arc */}
          <path
            d="M4.5 6.5V17.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Rising diagonal representing ambition */}
          <path
            d="M17.5 6.2L9.2 12L17.5 17.8"
            stroke="#B9C8B5"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Inner precision spine connector */}
          <path
            d="M7.5 12H9.6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Subtle bronze apex dot representing opportunity */}
          <circle cx="19.3" cy="5.2" r="1.45" fill="#A58F6A" />
        </svg>
      </span>

      {!iconOnly && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-semibold uppercase whitespace-nowrap",
              wordmarkClass,
              tone === "dark" ? "text-forest" : "text-ivory"
            )}
          >
            KARMAKHETRA
          </span>
          {showTagline && (
            <span
              className={cn(
                "mt-1 text-[9.5px] font-medium uppercase tracking-[0.14em] whitespace-nowrap",
                tone === "dark" ? "text-ink-muted" : "text-eucalyptus"
              )}
            >
              Career &amp; Placement
            </span>
          )}
        </div>
      )}
    </div>
  );
}
