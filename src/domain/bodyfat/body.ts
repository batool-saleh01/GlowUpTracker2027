import type { DayKey, Trend } from "@/data/types";
import { diffDays } from "@/domain/day/day";

export const measures = [
  { key: "height", name: "الطول", sided: false }, { key: "weight", name: "الوزن", sided: false },
  { key: "neck", name: "الرقبة", sided: false }, { key: "shoulders", name: "الكتفان", sided: false },
  { key: "chest", name: "الصدر", sided: false }, { key: "underChest", name: "أسفل الصدر", sided: false },
  { key: "waist", name: "الخصر", sided: false }, { key: "belly", name: "البطن", sided: false },
  { key: "hips", name: "الورك", sided: false }, { key: "thigh", name: "الفخذ", sided: true },
  { key: "calf", name: "الساق", sided: true }, { key: "upperArm", name: "العضد", sided: true },
  { key: "forearm", name: "الساعد", sided: true },
] as const;

export type Units = "metric" | "imperial";
const factor = (key: string) => (key === "weight" ? 2.20462262 : 1 / 2.54);
/** التخزين دائمًا بالسنتيمتر أو الكيلوغرام */
export const toShown = (v: number, key: string, units: Units) => +(units === "metric" ? v : v * factor(key)).toFixed(1);
export const toStored = (v: number, key: string, units: Units) => (units === "metric" ? v : v / factor(key));
export const unitName = (key: string, units: Units) =>
  key === "weight" ? (units === "metric" ? "كغ" : "رطل") : units === "metric" ? "سم" : "إنش";

export function isUnusual(key: string, value: number) {
  const [min, max] = key === "height" ? [100, 230] : key === "weight" ? [30, 250] : [5, 200];
  return value < min || value > max;
}

export const canEdit = (day: DayKey, today: DayKey) => diffDays(today, day) <= 7;

export function navyFat(sex: "male" | "female", m: Partial<Record<string, number>>) {
  const { height, neck, waist, belly, hips } = m;
  if (!height || !neck) return null;
  const girth = sex === "male" ? (belly ?? 0) - neck : waist && hips ? waist + hips - neck : 0;
  if (girth <= 0 || (sex === "male" && !belly)) return null;
  const density = sex === "male"
    ? 1.0324 - 0.19077 * Math.log10(girth) + 0.15456 * Math.log10(height)
    : 1.29579 - 0.35004 * Math.log10(girth) + 0.221 * Math.log10(height);
  return +(495 / density - 450).toFixed(1);
}

export function compare(previous: number, current: number, goal: Trend, key: string) {
  if (previous === current) return { arrow: "=", good: null };
  const up = current > previous;
  const good = key === "height" ? null : goal === "keep" ? false : goal === "up" ? up : !up;
  return { arrow: up ? "↑" : "↓", good };
}