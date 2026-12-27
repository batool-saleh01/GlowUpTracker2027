import type { DayKey, FastLog, ModePeriod, QadaDay } from "@/data/types";
import { addDays } from "@/domain/day/day";
import { activeModes } from "@/domain/modes/modes";
import { toHijri, type Offsets } from "./hijri";

type Input = { periods: ModePeriod[]; fasts: FastLog[]; existing: QadaDay[]; today: DayKey; offsets: Offsets; now: number };

/** يعيد التغييرات فقط، فتكرار تشغيله لا يضاعف العداد */
export function planQada({ periods, fasts, existing, today, offsets, now }: Input): QadaDay[] {
  const expected = new Map<DayKey, number>();
  const add = (day: DayKey) => {
    const h = toHijri(day, offsets);
    if (h.key.endsWith("-9")) expected.set(day, h.year);
  };
  for (const p of periods) {
    if (p.deletedAt || p.modeId !== "excuse") continue;
    const end = p.to && p.to < today ? p.to : today;
    for (let day = p.from; day <= end; day = addDays(day, 1)) add(day);
  }
  for (const f of fasts) {
    if (!f.deletedAt && !f.fasted && f.day <= today && activeModes(periods, f.day).has("travel")) add(f.day);
  }

  const changes: QadaDay[] = [];
  for (const [day, ramadanYear] of expected) {
    const old = existing.find((q) => q.id === `missed:${day}`);
    if (!old || old.deletedAt)
      changes.push({ id: `missed:${day}`, missedDay: day, ramadanYear, createdAt: old?.createdAt ?? now, updatedAt: now });
  }
  for (const q of existing) {
    if (!q.deletedAt && !q.madeUpOn && q.missedDay && !expected.has(q.missedDay))
      changes.push({ ...q, deletedAt: now, updatedAt: now });
  }
  return changes;
}