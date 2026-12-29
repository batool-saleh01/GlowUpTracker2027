import type { DayKey } from "@/data/types";
import type { Dropped } from "@/domain/modes/drops";
import { habitsOn, type HabitData } from "@/domain/recurrence/recurrence";
import { score, type ScoreItem } from "./score";

/** نسبة تبويب العادات، وفئة الدين تُحسب في تبويب الدين فقط */
export function habitPercent(day: DayKey, data: HabitData, dropped: Dropped = new Map()) {
  return score(
    habitsOn(day, data)
      .filter((i) => i.habit.createdIn === "habits" && i.habit.category !== "deen")
      .map((i): ScoreItem => ({
        done: i.done ? 1 : 0,
        target: 1,
        requirement: dropped.has(`habit:${i.habit.id}`) ? "exempt" : i.counts ? "required" : "optional",
      })),
  );
}