import { describe, expect, it } from "vitest";
import { droppedOn } from "@/domain/modes/drops";
import { deenPercent, type DeenDay } from "./deen";

const day: DeenDay = {
  modes: new Set(), dropped: new Map(), prayersDone: 5, rakaat: 4, rakaatTarget: 8,
  adhkarDone: 0, quranDone: true, habits: [],
};
const stamp = { createdAt: 1, updatedAt: 1 };

describe("نسبة الدين", () => {
  it("جزئية، وإسقاط الرواتب، والعذر", () => {
    expect(deenPercent(day)).toBe(72);
    expect(deenPercent({ ...day, dropped: new Map([["rawatib", "مرض"]]) })).toBe(75);
    expect(deenPercent({ ...day, modes: new Set(["excuse"]) })).toBe(33);
  });
  it("العادة الساقطة لا تُحتسب", () => {
    const habits = [{ id: "h", done: false, counts: true }];
    expect(deenPercent({ ...day, habits, dropped: new Map([["habit:h", "إجازة"]]) })).toBe(72);
  });
  it("لا يمكن إسقاط المحمي أو التنظيف بوضع مخصص", () => {
    const drops = ["rawatib", "fard", "quran", "cleaning"] as never[];
    const result = droppedOn("2027-03-01", {
      modes: [{ id: "m", name: "مرض", ...stamp }],
      versions: [{ id: "v", modeId: "m", from: "2027-01-01", drops, ...stamp }],
      periods: [{ id: "p", modeId: "m", from: "2027-03-01", ...stamp }],
      hardDays: [],
    });
    expect([...result.keys()]).toEqual(["rawatib"]);
  });
});