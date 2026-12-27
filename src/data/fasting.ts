import { isEditable } from "@/domain/day/day";
import { fastKinds, isForbidden } from "@/domain/hijri/fasting";
import { toHijri } from "@/domain/hijri/hijri";
import { planQada } from "@/domain/hijri/qada";
import { db } from "./db";
import { getHijriOffsets } from "./settings";
import type { DayKey } from "./types";

export async function getFasting(day: DayKey) {
  const [log, offsets, qada] = await Promise.all([db.fastLogs.get(day), getHijriOffsets(), db.qadaDays.toArray()]);
  const h = toHijri(day, offsets);
  const month = Number(h.key.split("-")[1]);
  const live = qada.filter((q) => !q.deletedAt);
  return {
    month,
    kinds: fastKinds(month, h.day, new Date(`${day}T00:00:00Z`).getUTCDay()),
    forbidden: isForbidden(month, h.day),
    fasted: log?.fasted,
    remaining: live.filter((q) => !q.madeUpOn).length,
    madeUpHere: live.some((q) => q.madeUpOn === day),
  };
}
export type Fasting = Awaited<ReturnType<typeof getFasting>>;

export async function syncQada(today: DayKey) {
  await db.transaction("rw", [db.modePeriods, db.fastLogs, db.qadaDays, db.hijriOffsets], async () => {
    const changes = planQada({
      periods: await db.modePeriods.toArray(),
      fasts: await db.fastLogs.toArray(),
      existing: await db.qadaDays.toArray(),
      offsets: await getHijriOffsets(),
      today,
      now: Date.now(),
    });
    if (changes.length) await db.qadaDays.bulkPut(changes);
  });
}

export async function setFasted(day: DayKey, today: DayKey, fasted: boolean) {
  if (!isEditable(day, today)) throw new Error("هذا اليوم للقراءة فقط");
  const old = await db.fastLogs.get(day);
  await db.fastLogs.put({ id: day, day, fasted, createdAt: old?.createdAt ?? Date.now(), updatedAt: Date.now() });
  await syncQada(today);
}

/** يسجل قضاء أقدم يوم، أو يتراجع عن قضاء هذا اليوم */
export async function toggleMadeUp(day: DayKey, today: DayKey) {
  if (!isEditable(day, today)) throw new Error("هذا اليوم للقراءة فقط");
  const live = (await db.qadaDays.toArray()).filter((q) => !q.deletedAt);
  const here = live.find((q) => q.madeUpOn === day);
  const target = here ?? live
    .filter((q) => !q.madeUpOn && (q.missedDay ?? "") < day)
    .sort((a, b) => (a.missedDay ?? "").localeCompare(b.missedDay ?? ""))[0];
  if (target) await db.qadaDays.put({ ...target, madeUpOn: here ? undefined : day, updatedAt: Date.now() });
}