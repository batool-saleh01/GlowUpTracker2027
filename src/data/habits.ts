import { isEditable } from "@/domain/day/day";
import { db } from "./db";
import { uid } from "./id";
import { getHijriOffsets } from "./settings";
import type { Category, DayKey, Habit, Mood, Schedule } from "./types";

export async function getHabits() {
  const [habits, versions, logs, moods, offsets] = await Promise.all([
    db.habits.toArray(), db.habitVersions.toArray(), db.habitLogs.toArray(), db.moods.toArray(), getHijriOffsets(),
  ]);
  return { habits, versions, logs, moods, offsets };
}

export async function addHabit(name: string, category: Category, schedule: Schedule, today: DayKey, createdIn: Habit["createdIn"]) {
  const id = uid();
  const stamp = { createdAt: Date.now(), updatedAt: Date.now() };
  await db.transaction("rw", db.habits, db.habitVersions, async () => {
    await db.habits.add({ id, name, category, createdIn, ...stamp });
    await db.habitVersions.add({ id: uid(), habitId: id, from: today, schedule, weight: 1, ...stamp });
  });
}

/** الأرشفة لا تغير الأيام الماضية */
export async function archiveHabit(id: string, today: DayKey) {
  await db.habits.update(id, { archivedFrom: today, updatedAt: Date.now() });
}

export async function setHabitDone(day: DayKey, today: DayKey, habitId: string, done: boolean) {
  if (!isEditable(day, today)) throw new Error("هذا اليوم للقراءة فقط");
  await db.habitLogs.put({ id: `${day}:${habitId}`, habitId, day, done, createdAt: Date.now(), updatedAt: Date.now() });
}

export async function setMood(day: DayKey, today: DayKey, value: Mood["value"]) {
  if (!isEditable(day, today)) throw new Error("هذا اليوم للقراءة فقط");
  await db.moods.put({ id: day, day, value, createdAt: Date.now(), updatedAt: Date.now() });
}