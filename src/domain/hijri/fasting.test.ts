import { describe, expect, it } from "vitest";
import type { ModePeriod } from "@/data/types";
import { addDays } from "@/domain/day/day";
import { fastKinds } from "./fasting";
import { toHijri } from "./hijri";
import { planQada } from "./qada";

let start = "2027-01-01";
while (!toHijri(start, {}).key.endsWith("-9")) start = addDays(start, 1);

const period = (modeId: string): ModePeriod => ({ id: modeId, modeId, from: start, to: addDays(start, 2), createdAt: 1, updatedAt: 1 });
const base = { fasts: [], existing: [], today: addDays(start, 5), offsets: {}, now: 2 };

describe("الصيام والقضاء", () => {
  it("يستثني 13 ذي الحجة والعيد", () => {
    expect(fastKinds(12, 13, 1)).toEqual([]);
    expect(fastKinds(10, 1, 1)).toEqual([]);
    expect(fastKinds(12, 14, 0)).toEqual(["whiteDays"]);
  });
  it("العذر يضيف أيامه دون تكرار", () => {
    const periods = [period("excuse")];
    const first = planQada({ ...base, periods });
    expect(first).toHaveLength(3);
    expect(planQada({ ...base, periods, existing: first })).toEqual([]);
  });
  it("السفر يضيف فقط عند الإجابة بلا", () => {
    const fast = (fasted: boolean) => [{ id: start, day: start, fasted, createdAt: 1, updatedAt: 1 }];
    const periods = [period("travel")];
    expect(planQada({ ...base, periods, fasts: fast(false) })).toHaveLength(1);
    expect(planQada({ ...base, periods, fasts: fast(true) })).toHaveLength(0);
  });
});