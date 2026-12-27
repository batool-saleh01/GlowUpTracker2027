import { describe, expect, it } from "vitest";
import { adhkarPeriod } from "@/domain/day/adhkar";
import { quranCount } from "./quran";

describe("القرآن والأذكار", () => {
  it("يحسب العدد ويرفض الإدخال الخاطئ", () => {
    expect(quranCount({ from: 5, to: 9 })).toBe(5);
    expect(quranCount({ count: 2.5 })).toBe(2.5);
    expect(quranCount({ from: 9, to: 5 })).toBeNull();
    expect(quranCount({ from: 3 })).toBeNull();
    expect(quranCount({ count: 0 })).toBeNull();
  });
  it("الصباح حتى 15:00 ثم المساء", () => {
    expect(adhkarPeriod(new Date(2027, 0, 1, 14, 59))).toBe("morning");
    expect(adhkarPeriod(new Date(2027, 0, 1, 15, 0))).toBe("evening");
    expect(adhkarPeriod(new Date(2027, 0, 1, 2, 0))).toBe("evening");
  });
});