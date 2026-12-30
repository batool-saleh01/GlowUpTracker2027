import { describe, expect, it } from "vitest";
import { toMinor, yearSummary } from "./money";

const tx = (day: string, direction: "in" | "out", amountMinor: number) =>
  ({ id: day + direction, day, direction, amountMinor, currency: "ILS" as const, party: "x", createdAt: 1, updatedAt: 1 });

describe("المال", () => {
  it("يحول إلى أغورة ويرفض الخاطئ", () => {
    expect(toMinor("12.5")).toBe(1250);
    expect(toMinor("0,07")).toBe(7);
    expect(toMinor("-3")).toBe(-300);
    expect(toMinor("1.234")).toBeNull();
  });
  it("يرحّل الرصيد ويقبل السالب", () => {
    const all = [tx("2026-12-01", "in", 500), tx("2027-01-05", "out", 2000), tx("2027-02-01", "in", 300)];
    const s = yearSummary(all, 2027, 1000);
    expect(s.carried).toBe(1500);
    expect(s.balance).toBe(-200);
    expect(s.months[0].out).toBe(2000);
  });
});