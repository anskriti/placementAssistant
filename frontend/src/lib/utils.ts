import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ApplicationStatus, SkillMatchStatus, SkillPriority } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatReadableDate(isoDate?: string): string {
  if (!isoDate) return "—";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(monthIdx) || Number.isNaN(day) || !months[monthIdx]) {
    return isoDate;
  }
  return `${day} ${months[monthIdx]} ${year}`;
}

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; badgeClass: string; dotClass: string; order: number }
> = {
  interested: {
    label: "Interested",
    badgeClass: "bg-ivory-deep text-ink border-olive-border",
    dotClass: "bg-ink-subtle",
    order: 1,
  },
  applied: {
    label: "Applied",
    badgeClass: "bg-eucalyptus-soft text-forest border-eucalyptus",
    dotClass: "bg-sage",
    order: 2,
  },
  assessment: {
    label: "Assessment",
    badgeClass: "bg-bronze-soft text-bronze-dark border-[#E0D3BC]",
    dotClass: "bg-bronze",
    order: 3,
  },
  interview: {
    label: "Interview",
    badgeClass: "bg-[#DCE7DF] text-forest border-[#B7CCB9]",
    dotClass: "bg-forest-soft",
    order: 4,
  },
  offered: {
    label: "Offered",
    badgeClass: "bg-forest text-ivory border-forest",
    dotClass: "bg-eucalyptus",
    order: 5,
  },
  rejected: {
    label: "Rejected",
    badgeClass: "bg-status-missing-bg text-status-missing border-[#E2C6C0]",
    dotClass: "bg-status-missing",
    order: 6,
  },
};

export const SKILL_MATCH_META: Record<
  SkillMatchStatus,
  { label: string; badgeClass: string; barClass: string }
> = {
  found: {
    label: "Found",
    badgeClass: "bg-status-found-bg text-status-found border-[#C4DACB]",
    barClass: "bg-status-found",
  },
  partial: {
    label: "Partially Demonstrated",
    badgeClass: "bg-status-partial-bg text-status-partial border-[#E3D4B5]",
    barClass: "bg-bronze",
  },
  missing: {
    label: "Not Found",
    badgeClass: "bg-status-missing-bg text-status-missing border-[#E4C7C1]",
    barClass: "bg-status-missing",
  },
};

export const PRIORITY_META: Record<
  SkillPriority,
  { label: string; badgeClass: string }
> = {
  high: {
    label: "High priority",
    badgeClass: "bg-status-missing-bg text-status-missing border-[#E4C7C1]",
  },
  medium: {
    label: "Medium priority",
    badgeClass: "bg-bronze-soft text-bronze-dark border-[#E0D3BC]",
  },
  low: {
    label: "Good to have",
    badgeClass: "bg-eucalyptus-soft text-forest border-eucalyptus",
  },
};

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
