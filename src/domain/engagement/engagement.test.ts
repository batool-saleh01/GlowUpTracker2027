import { describe, expect, it } from "vitest";
import { challengeDay, toggleDay } from "./challenges";
import { phrasesFor } from "./phrases";

const at = (month: number, day: number, progress: number | null = null) =>
  phrasesFor({ month, day, progress, dayIndex: 0 }, []);

describe("العبارات والتحديات", () => {
  it("تختار حسب الموسم ثم التقدم", () => {
    expect(at(12, 9)[0]).toContain("عرفة");
    expect(at(9, 20)[0]).toContain("دخلت العشر");
    expect(at(3, 5, 90)[0]).toContain("ثباتكِ");
    expect(at(3, 5, 20)[0]).toContain("التعثر");
  });
  it("تعد أيام التحدي", () => {
    const c = { name: "x", start: "2027-01-01", done: [] };
    expect(challengeDay(c, "2027-01-07")).toBe(7);
    expect(toggleDay(toggleDay(c, "2027-01-01"), "2027-01-01").done).toEqual([]);
  });
});