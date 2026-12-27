import type { DayKey } from "@/data/types";
import { addDays, diffDays } from "@/domain/day/day";

export type Offsets = Record<string, number>;
export type HijriMonth = { key: string; year: number; start: DayKey };

const numeric = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura-nu-latn", {
  timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric",
});
const named = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", { timeZone: "UTC", month: "long" });

function monthContaining(day: DayKey): HijriMonth {
  const parts = numeric.formatToParts(new Date(`${day}T00:00:00Z`));
  const get = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? "", 10);
  const year = get("year");
  return { key: `${year}-${get("month")}`, year, start: addDays(day, 1 - get("day")) };
}
export function monthsAround(day: DayKey): HijriMonth[] {
  const current = monthContaining(day);
  return [monthContaining(addDays(current.start, -1)), current, monthContaining(addDays(current.start, 31))];
}
export const monthName = (m: HijriMonth) => named.format(new Date(`${addDays(m.start, 10)}T00:00:00Z`));

export function toHijri(day: DayKey, offsets: Offsets) {
  const months = monthsAround(day).map((m) => ({ ...m, start: addDays(m.start, -(offsets[m.key] ?? 0)) }));
  const month = [...months].reverse().find((m) => m.start <= day) ?? months[0];
  return { ...month, day: diffDays(day, month.start) + 1 };
}