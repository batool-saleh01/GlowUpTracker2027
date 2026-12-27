import type { Requirement } from "@/domain/modes/modes";

export type ScoreItem = { done: number; target: number; requirement: Requirement };

/** أوزان متساوية وإنجاز جزئي نسبي. null تعني: لا بنود مطلوبة */
export function score(items: ScoreItem[]): number | null {
  const required = items.filter((i) => i.requirement === "required" && i.target > 0);
  if (required.length === 0) return null;
  const sum = required.reduce((total, i) => total + Math.min(i.done / i.target, 1), 0);
  return Math.round((sum / required.length) * 100);
}