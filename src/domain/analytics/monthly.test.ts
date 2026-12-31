import { describe, expect, it } from "vitest";
import { average, monthsBack, summarizeMonth, type MonthlyData } from "./monthly";

const stamp = { createdAt: 1, updatedAt: 1 };
const empty: MonthlyData = {
  habits: { habits: [], versions: [], logs: [], offsets: {} },
  custom: { modes: [], versions: [], periods: [], hardDays: [] },
  prayers: [], rawatib: [], adhkar: [], quran: [], fasts: [], moods: [], transactions: [],
  cleaning: [], goalEntries: [], weights: [], listItems: [], events: [],
};
const days = ["2027-05-01", "2027-05-02", "2027-05-03"];

describe("التحليل الشهري", () => {
  it("الشهر غير المستخدم صفر", () => {
    expect(summarizeMonth(days, empty, "2027-06-01")).toMatchObject({ used: false, deen: 0, habits: 0 });
  });
  it("أيام العذر لا تُعد خللًا", () => {
    const prayers = (["fajr", "dhuhr", "asr", "maghrib", "isha"] as const)
      .map((prayer) => ({ id: prayer, day: days[0], prayer, status: "onTime" as const, ...stamp }));
    const periods = [{ id: "p", modeId: "excuse", from: days[1], to: days[2], ...stamp }];
    const result = summarizeMonth(days, { ...empty, prayers, custom: { ...empty.custom, periods } }, "2027-06-01");
    expect(result.items["الفجر"]).toEqual({ done: 1, total: 1 });
    expect(result.deen).toBe(19);
  });
  it("الأشهر والمتوسط", () => {
    expect(monthsBack("2027-03-15", "gregorian", 2, {})[1].days).toHaveLength(28);
    expect(average([10, null, 20])).toBe(15);
  });
});