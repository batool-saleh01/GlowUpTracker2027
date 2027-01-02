import { describe, expect, it } from "vitest";
import { phraseDay } from "./night";

describe("ليالي العشر", () => {
  it("تبدأ مساء اليوم السابق وتستمر بعد منتصف الليل", () => {
    expect(phraseDay(9, 19, 16)).toBe(19);
    expect(phraseDay(9, 19, 17)).toBe(20);
    expect(phraseDay(9, 19, 2)).toBe(20);
    expect(phraseDay(8, 19, 20)).toBe(19);
  });
});