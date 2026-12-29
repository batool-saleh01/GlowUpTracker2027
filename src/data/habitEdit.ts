import { db } from "./db";
import { uid } from "./id";
import type { DayKey, Schedule } from "./types";

/** التكرار الجديد يسري من اليوم، والماضي يبقى على إصداره */
export async function updateHabit(habitId: string, name: string, schedule: Schedule, today: DayKey) {
  const now = Date.now();
  await db.transaction("rw", db.habits, db.habitVersions, async () => {
    await db.habits.update(habitId, { name, updatedAt: now });
    const same = (await db.habitVersions.where("habitId").equals(habitId).toArray()).find((v) => v.from === today);
    await db.habitVersions.put({
      id: same?.id ?? uid(), habitId, from: today, schedule, weight: same?.weight ?? 1,
      createdAt: same?.createdAt ?? now, updatedAt: now,
    });
  });
}