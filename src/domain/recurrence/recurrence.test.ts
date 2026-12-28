import { describe, expect, it } from "vitest";
import type { Schedule } from "@/data/types";
import { habitsOn, weekStart, type HabitData } from "./recurrence";

const stamp = { createdAt: 1, updatedAt: 1 };
const data = (schedule: Schedule, doneOn?: string): HabitData => ({
  habits: [{ id: "h", name: "x", category: "health", createdIn: "habits", ...stamp }],
  versions: [{ id: "v", habitId: "h", from: "2027-01-01", schedule, weight: 1, ...stamp }],
  logs: doneOn ? [{ id: "l", habitId: "h", day: doneOn, done: true, ...stamp }] : [],
  offsets: {},
});
const visible = (day: string, d: HabitData) => habitsOn(day, d).length === 1;

describe("التكرار", () => {
  it("الأسبوعية تختفي بعد إنجازها حتى السبت", () => {
    const d = data({ kind: "weeklyOnce" }, "2027-01-02");
    expect(weekStart("2027-01-08")).toBe("2027-01-02");
    expect(visible("2027-01-02", d)).toBe(true);
    expect(visible("2027-01-08", d)).toBe(false);
    expect(visible("2027-01-09", d)).toBe(true);
  });
  it("أيام الأسبوع والمدة", () => {
    expect(visible("2027-01-04", data({ kind: "weekdays", days: [1] }))).toBe(true);
    expect(visible("2027-01-05", data({ kind: "weekdays", days: [1] }))).toBe(false);
    const month = data({ kind: "duration", from: "2027-01-31", length: 1, unit: "month" });
    expect(visible("2027-02-27", month)).toBe(true);
    expect(visible("2027-02-28", month)).toBe(false);
  });
});