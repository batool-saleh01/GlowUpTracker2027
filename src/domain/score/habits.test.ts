import { describe, expect, it } from "vitest";
import { habitPercent } from "./habits";

const stamp = { createdAt: 1, updatedAt: 1 };
const data = (done: string[]) => ({
  habits: [{ id: "h", name: "x", category: "health" as const, createdIn: "habits" as const, ...stamp }],
  versions: [{ id: "v", habitId: "h", from: "2027-01-02", schedule: { kind: "weeklyOnce" as const }, weight: 1, ...stamp }],
  logs: done.map((day) => ({ id: day, habitId: "h", day, done: true, ...stamp })),
  offsets: {},
});

describe("نسبة العادة الأسبوعية", () => {
  it("يوم الإنجاز أو الجمعة فقط", () => {
    expect(habitPercent("2027-01-04", data([]))).toBeNull();
    expect(habitPercent("2027-01-04", data(["2027-01-04"]))).toBe(100);
    expect(habitPercent("2027-01-08", data([]))).toBe(0);
  });
});