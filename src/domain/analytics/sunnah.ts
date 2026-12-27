import type { DayKey, FastLog, ModePeriod } from "@/data/types";
import { addDays } from "@/domain/day/day";
import { fastKinds, type FastKind } from "@/domain/hijri/fasting";
import { toHijri, type Offsets } from "@/domain/hijri/hijri";
import { activeModes } from "@/domain/modes/modes";

export type SunnahKind = Exclude<FastKind, "ramadan">;
export type Count = { fasted: number; available: number };
type Input = { from: DayKey; today: DayKey; scope: "month" | "year"; fasts: FastLog[]; periods: ModePeriod[]; offsets: Offsets };

export function sunnahStats({ from, today, scope, fasts, periods, offsets }: Input) {
  const current = toHijri(today, offsets);
  const done = new Set(fasts.filter((f) => !f.deletedAt && f.fasted).map((f) => f.day));
  const kinds: Partial<Record<SunnahKind, Count>> = {};
  let days = 0;

  for (let day = from; day <= today; day = addDays(day, 1)) {
    const h = toHijri(day, offsets);
    if (scope === "month" ? h.key !== current.key : h.year !== current.year) continue;
    const fasted = done.has(day);
    if (day === today && !fasted) continue; // اليوم لم ينتهِ بعد
    if (activeModes(periods, day).has("excuse")) continue;
    const month = Number(h.key.split("-")[1]);
    const list = fastKinds(month, h.day, new Date(`${day}T00:00:00Z`).getUTCDay())
      .filter((k): k is SunnahKind => k !== "ramadan");
    if (list.length && fasted) days++;
    for (const kind of list) {
      const count = (kinds[kind] ??= { fasted: 0, available: 0 });
      count.available++;
      if (fasted) count.fasted++;
    }
  }
  // الست من شوال: المطلوب ستة أيام لا الشهر كله
  if (kinds.shawwal) {
    kinds.shawwal = { fasted: Math.min(kinds.shawwal.fasted, 6), available: 6 };
  }
  return { kinds, days };
}