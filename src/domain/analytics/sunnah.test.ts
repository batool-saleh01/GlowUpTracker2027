import { describe, expect, it } from "vitest";
import { planQada } from "@/domain/hijri/qada";
import { sunnahStats } from "./sunnah";

const stamp = { createdAt: 1, updatedAt: 1 };
const fasts = [{ id: "a", day: "2027-01-04", fasted: true, ...stamp }];
const base = { from: "2027-01-04", today: "2027-01-08", scope: "year" as const, fasts, offsets: {} };

describe("صيام السنن", () => {
  it("يعد الاثنين والخميس ويستثني العذر", () => {
    expect(sunnahStats({ ...base, periods: [] }).kinds.mondayThursday).toEqual({ fasted: 1, available: 2 });
    const periods = [{ id: "e", modeId: "excuse", from: "2027-01-07", to: "2027-01-07", ...stamp }];
    expect(sunnahStats({ ...base, periods }).kinds.mondayThursday).toEqual({ fasted: 1, available: 1 });
  });
  it("المزامنة لا تحذف القضاء اليدوي", () => {
    const existing = [{ id: "manual:1:0", ...stamp }];
    expect(planQada({ periods: [], fasts: [], existing, today: "2027-03-01", offsets: {}, now: 2 })).toEqual([]);
  });
});