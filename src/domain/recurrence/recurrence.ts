import type { DayKey, Habit, HabitLog, HabitVersion, Schedule } from "@/data/types";
import { addDays } from "@/domain/day/day";
import { toHijri, type Offsets } from "@/domain/hijri/hijri";

export type HabitData = { habits: Habit[]; versions: HabitVersion[]; logs: HabitLog[]; offsets: Offsets };

const weekday = (day: DayKey) => new Date(`${day}T00:00:00Z`).getUTCDay();
/** الأسبوع يبدأ السبت */
export const weekStart = (day: DayKey) => addDays(day, -((weekday(day) + 1) % 7));

export function durationEnd(from: DayKey, length: number, unit: "day" | "week" | "month"): DayKey {
  if (unit !== "month") return addDays(from, unit === "week" ? length * 7 : length);
  const [y, m, d] = from.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + length, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + length, Math.min(d, last))).toISOString().slice(0, 10);
}

function matches(s: Schedule, day: DayKey, offsets: Offsets): boolean {
  switch (s.kind) {
    case "daily":
    case "weeklyOnce":
      return true;
    case "weekdays":
      return s.days.includes(weekday(day));
    case "date": {
      if (s.calendar === "gregorian") return s.date === day;
      const h = toHijri(day, offsets);
      return s.date === `${h.year}-${h.key.split("-")[1]}-${h.day}`;
    }
    case "duration":
      return day >= s.from && day < durationEnd(s.from, s.length, s.unit);
  }
}

export function versionOn(versions: HabitVersion[], habitId: string, day: DayKey) {
  return versions
    .filter((v) => !v.deletedAt && v.habitId === habitId && v.from <= day)
    .sort((a, b) => a.from.localeCompare(b.from))
    .at(-1);
}

export function habitsOn(day: DayKey, { habits, versions, logs, offsets }: HabitData) {
  return habits.flatMap((habit) => {
    if (habit.deletedAt || (habit.archivedFrom && day >= habit.archivedFrom)) return [];
    const version = versionOn(versions, habit.id, day);
    if (!version || !matches(version.schedule, day, offsets)) return [];
    const mine = logs.filter((l) => !l.deletedAt && l.habitId === habit.id && l.done);
    const weekly = version.schedule.kind === "weeklyOnce";
    if (weekly && mine.some((l) => l.day >= weekStart(day) && l.day < day)) return [];
    const done = mine.some((l) => l.day === day);
    // الأسبوعية تدخل النسبة يوم إنجازها، أو الجمعة إن لم تُنجز
    const counts = !weekly || done || weekday(day) === 5;
    return [{ habit, version, done, counts }];
  });
}