import { describe, expect, it } from "vitest";
import { goalProgress, isValidRange, yearCounter } from "./goal";

describe("أهداف 2027", () => {
  it("تنازلي وتصاعدي مع الحصر", () => {
    expect(goalProgress({ start: 79, target: 69, current: 74.5 })).toBe(45);
    expect(goalProgress({ start: 0, target: 100, current: 130 })).toBe(100);
    expect(goalProgress({ start: 79, target: 69, current: 82 })).toBe(0);
    expect(goalProgress({ start: 5 })).toBeNull();
  });
  it("يمنع تساوي البداية والهدف", () => {
    expect(isValidRange(70, 70)).toBe(false);
  });
  it("العداد قبل السنة وخلالها", () => {
    expect(yearCounter("2026-12-30", 2027)).toEqual({ phase: "before", remaining: 2 });
    expect(yearCounter("2027-01-01", 2027)).toEqual({ phase: "during", elapsed: 1, remaining: 364 });
  });
});