import type { DayKey } from "@/data/types";
import { habitsOn, type HabitData } from "@/domain/recurrence/recurrence";
import { score } from "./score";

/** نسبة تبويب العادات، وفئة الدين تُحسب في تبويب الدين فقط */
export function habitPercent(day: DayKey, data: HabitData) {
  return score(
    habitsOn(day, data)
      .filter((i) => i.habit.createdIn === "habits" && i.habit.category !== "deen")
      .map((i) => ({ done: i.done ? 1 : 0, target: 1, requirement: i.counts ? ("required" as const) : ("optional" as const) })),
  );
}