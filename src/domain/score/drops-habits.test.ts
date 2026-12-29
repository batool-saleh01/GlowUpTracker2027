import { describe, expect, it } from "vitest";
import { planToggle } from "@/domain/modes/modes";
import { habitPercent } from "./habits";

const stamp = { createdAt: 1, updatedAt: 1 };
const habit = (id: string) => ({ id, name: id, category: "health" as const, createdIn: "habits" as const, ...stamp });
const version = (id: string) => ({ id, habitId: id, from: "2027-01-01", schedule: { kind: "daily" as const }, weight: 1, ...stamp });
const data = {
  habits: [habit("a"), habit("b")],
  versions: [version("a"), version("b")],
  logs: [{ id: "l", habitId: "a", day: "2027-01-05", done: true, ...stamp }],
  offsets: {},
};

describe("الإسقاط", () => {
  it("العادة الساقطة لا تنقص النسبة", () => {
    expect(habitPercent("2027-01-05", data)).toBe(50);
    expect(habitPercent("2027-01-05", data, new Map([["habit:b", "مرض"]]))).toBe(100);
  });
  it("الوضع المخصص يُفعَّل ثم يُلغى في اليوم نفسه", () => {
    const [on] = planToggle([], "sick", "2027-01-05", "p", 1);
    const [off] = planToggle([on], "sick", "2027-01-05", "q", 2);
    expect(off.deletedAt).toBe(2);
  });
});