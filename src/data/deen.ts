import { isEditable } from "@/domain/day/day";
import { planToggle, type Builtin } from "@/domain/modes/modes";
import { db } from "./db";
import type { AdhkarLog, DayKey, Prayer, PrayerLog } from "./types";

function guard(day: DayKey, today: DayKey) {
  if (!isEditable(day, today)) throw new Error("هذا اليوم للقراءة فقط");
}
const stamp = (createdAt?: number) => ({ createdAt: createdAt ?? Date.now(), updatedAt: Date.now() });

export async function getDeen(day: DayKey) {
  const [prayers, rawatib, adhkar, periods] = await Promise.all([
    db.prayerLogs.where("day").equals(day).toArray(),
    db.rawatibLogs.get(day),
    db.adhkarLogs.where("day").equals(day).toArray(),
    db.modePeriods.toArray(),
  ]);
  return { day, prayers: prayers.filter((p) => !p.deletedAt), rakaat: rawatib?.rakaat ?? 0, adhkar, periods };
}

export async function setPrayer(day: DayKey, today: DayKey, prayer: Prayer, status: PrayerLog["status"] | null) {
  guard(day, today);
  const id = `${day}:${prayer}`;
  const old = await db.prayerLogs.get(id);
  await db.prayerLogs.put({
    id, day, prayer, ...stamp(old?.createdAt),
    status: status ?? old?.status ?? "onTime",
    deletedAt: status ? undefined : Date.now(),
  });
}
export async function setRawatib(day: DayKey, today: DayKey, rakaat: number) {
  guard(day, today);
  const old = await db.rawatibLogs.get(day);
  await db.rawatibLogs.put({ id: day, day, rakaat, ...stamp(old?.createdAt) });
}
export async function setAdhkar(day: DayKey, today: DayKey, period: AdhkarLog["period"], done: boolean) {
  guard(day, today);
  const id = `${day}:${period}`;
  const old = await db.adhkarLogs.get(id);
  await db.adhkarLogs.put({ id, day, period, done, ...stamp(old?.createdAt) });
}
export async function toggleMode(day: DayKey, today: DayKey, mode: Builtin) {
  guard(day, today);
  await db.transaction("rw", db.modePeriods, async () => {
    const periods = await db.modePeriods.toArray();
    // معرّف لا يعتمد على randomUUID لأنه لا يعمل على الهاتف عبر http
    const id = `${mode}:${day}`;
    await db.modePeriods.bulkPut(planToggle(periods, mode, day, id, Date.now()));
  });
}