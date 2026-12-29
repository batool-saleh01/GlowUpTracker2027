import { isEditable } from "@/domain/day/day";
import { planToggle } from "@/domain/modes/modes";
import { db } from "./db";
import { uid } from "./id";
import type { DayKey, Droppable } from "./types";

export async function getModeData() {
  const [modes, versions, periods, hardDays] = await Promise.all([
    db.modes.toArray(), db.modeVersions.toArray(), db.modePeriods.toArray(), db.hardDays.toArray(),
  ]);
  return { modes, versions, periods, hardDays };
}

const toggled = <V,>(list: V[], item: V) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export async function createMode(name: string) {
  const now = Date.now();
  await db.modes.add({ id: uid(), name, createdAt: now, updatedAt: now });
}

export async function toggleModeDrop(modeId: string, item: Droppable, today: DayKey) {
  await db.transaction("rw", db.modeVersions, async () => {
    const all = (await db.modeVersions.where("modeId").equals(modeId).toArray()).sort((a, b) => a.from.localeCompare(b.from));
    const latest = all.filter((v) => v.from <= today).at(-1);
    const same = all.find((v) => v.from === today);
    const now = Date.now();
    await db.modeVersions.put({
      id: same?.id ?? uid(), modeId, from: today, drops: toggled(latest?.drops ?? [], item),
      createdAt: same?.createdAt ?? now, updatedAt: now,
    });
  });
}

export async function toggleCustomMode(modeId: string, today: DayKey) {
  await db.transaction("rw", db.modePeriods, async () => {
    const periods = await db.modePeriods.toArray();
    await db.modePeriods.bulkPut(planToggle(periods, modeId, today, `${modeId}:${today}`, Date.now()));
  });
}

export async function toggleHardDayItem(day: DayKey, today: DayKey, item: Droppable) {
  if (!isEditable(day, today)) throw new Error("هذا اليوم للقراءة فقط");
  const old = await db.hardDays.get(day);
  const now = Date.now();
  await db.hardDays.put({
    id: day, day, optionalItems: toggled(old?.optionalItems ?? [], item),
    createdAt: old?.createdAt ?? now, updatedAt: now,
  });
}