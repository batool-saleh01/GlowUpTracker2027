import { describe, expect, it } from "vitest";
import { addDays, dayKeyOf, isEditable } from "./day";

describe("day", () => {
  it("ينتهي اليوم 4:00 فجرًا حتى عبر السنة", () => {
    expect(dayKeyOf(new Date(2027, 0, 1, 3, 59))).toBe("2026-12-31");
    expect(dayKeyOf(new Date(2027, 0, 1, 4, 0))).toBe("2027-01-01");
  });
  it("يقبل اليوم وأمس فقط", () => {
    const today = "2027-03-01";
    expect(isEditable(today, today)).toBe(true);
    expect(isEditable("2027-02-28", today)).toBe(true);
    expect(isEditable("2027-02-27", today)).toBe(false);
    expect(isEditable(addDays(today, 1), today)).toBe(false);
  });
});