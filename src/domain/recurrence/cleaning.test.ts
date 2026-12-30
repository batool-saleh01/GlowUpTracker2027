import { describe, expect, it } from "vitest";
import type { CleanRule } from "@/data/types";
import { cleaningSummary, nextDue } from "./cleaning";

const stamp = { createdAt: 1, updatedAt: 1 };
const task = (rule: CleanRule, firstDue = "2027-01-01") => ({ id: "t", name: "x", room: "y", rule, firstDue, ...stamp });
const log = (dueOn: string, doneOn: string) => [{ id: "l", taskId: "t", dueOn, doneOn, ...stamp }];

describe("التنظيف", () => {
  it("نهاية الشهر والتنفيذ المبكر", () => {
    const monthly = task({ kind: "interval", every: 1, unit: "month" });
    expect(nextDue(monthly, log("2027-01-31", "2027-01-31"))).toBe("2027-02-28");
    const weekly = task({ kind: "interval", every: 7, unit: "day" });
    expect(nextDue(weekly, log("2027-01-10", "2027-01-05"))).toBe("2027-01-12");
  });
  it("أيام الأسبوع", () => {
    const mondays = task({ kind: "weekdays", days: [1] });
    expect(nextDue(mondays, [])).toBe("2027-01-04");
    expect(nextDue(mondays, log("2027-01-04", "2027-01-03"))).toBe("2027-01-11");
  });
  it("المتأخرة تُحسب، وتسقط في السفر", () => {
    const t = [task({ kind: "interval", every: 1, unit: "week" })];
    expect(cleaningSummary(t, [], "2027-01-10", false).percent).toBe(0);
    expect(cleaningSummary(t, [], "2027-01-10", true).percent).toBeNull();
  });
});