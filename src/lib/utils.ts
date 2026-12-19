import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Below Expectations",
  3: "Meets Expectations",
  4: "Good",
  5: "Excellent",
};

export function normalizeReviewMonth(monthInput: string): string {
  // Accepts "YYYY-MM" or "YYYY-MM-DD" and returns "YYYY-MM-01"
  const match = monthInput.trim().match(/^(\d{4}-\d{2})/);
  if (!match) {
    throw new Error("Invalid review month format");
  }
  return `${match[1]}-01`;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

export function formatReviewMonth(dateStr: string, pattern = "MMMM yyyy"): string {
  try {
    const normalized = dateStr.length === 7 ? `${dateStr}-01` : dateStr;
    return format(parseISO(normalized), pattern);
  } catch {
    return dateStr;
  }
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

export function calculateAverageScore(
  outputQuality: number,
  attendance: number,
  teamwork: number
): number {
  return Number(((outputQuality + attendance + teamwork) / 3).toFixed(2));
}

export function getScoreTone(score: number): {
  badgeClass: string;
  textClass: string;
  label: string;
} {
  if (score >= 4.5) {
    return {
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      textClass: "text-emerald-700",
      label: "Excellent",
    };
  }
  if (score >= 3.5) {
    return {
      badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
      textClass: "text-indigo-700",
      label: "Good",
    };
  }
  if (score >= 2.5) {
    return {
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      textClass: "text-amber-700",
      label: "Meets Expectations",
    };
  }
  return {
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    textClass: "text-rose-700",
    label: "Needs Focus",
  };
}
