import type { DayKey } from "@/data/types";
import { diffDays } from "@/domain/day/day";

export const isValidRange = (start?: number, target?: number) =>
  start === undefined || target === undefined || start !== target;

/** نسبة محصورة بين 0 و100، أو null إن نقصت القيم */
export function goalProgress({ start, target, current }: { start?: number; target?: number; current?: number }) {
  if (start === undefined || target === undefined || current === undefined || start === target) return null;
  return Math.round(Math.min(Math.max((current - start) / (target - start), 0), 1) * 100);
}

export function yearCounter(today: DayKey, year: number) {
  const first = `${year}-01-01`;
  const last = `${year}-12-31`;
  if (today < first) return { phase: "before" as const, remaining: diffDays(first, today) };
  if (today > last) return { phase: "after" as const, elapsed: diffDays(today, last) };
  return { phase: "during" as const, elapsed: diffDays(today, first) + 1, remaining: diffDays(last, today) };
}