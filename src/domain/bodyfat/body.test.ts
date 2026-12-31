import { describe, expect, it } from "vitest";
import { canEdit, compare, navyFat, toShown, toStored } from "./body";

describe("قياسات الجسم", () => {
  it("معادلة الدهون وتحويل الوحدات", () => {
    expect(navyFat("male", { height: 180, neck: 38, belly: 85 })).toBeCloseTo(16.1, 0);
    expect(navyFat("female", { height: 165, neck: 32 })).toBeNull();
    expect(toShown(toStored(150, "weight", "imperial"), "weight", "imperial")).toBe(150);
  });
  it("السهم ومهلة الأسبوع", () => {
    expect(compare(70, 68, "down", "weight")).toEqual({ arrow: "↓", good: true });
    expect(compare(165, 166, "down", "height").good).toBeNull();
    expect(canEdit("2027-01-01", "2027-01-08")).toBe(true);
    expect(canEdit("2027-01-01", "2027-01-09")).toBe(false);
  });
});