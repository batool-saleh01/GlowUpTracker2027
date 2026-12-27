import type { DayKey } from "@/data/types";

const pad = (n: number) => String(n).padStart(2, "0");

/** قبل ساعة نهاية اليوم نبقى في اليوم السابق */
export function dayKeyOf(now: Date, dayEndHour = 4): DayKey {
  const d = new Date(now);
  if (d.getHours() < dayEndHour) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function addDays(day: DayKey, n: number): DayKey {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const diffDays = (a: DayKey, b: DayKey) => (Date.parse(a) - Date.parse(b)) / 86_400_000;

/** القفل الزمني: اليوم وأمس فقط */
export const isEditable = (day: DayKey, today: DayKey) => day === today || day === addDays(today, -1);