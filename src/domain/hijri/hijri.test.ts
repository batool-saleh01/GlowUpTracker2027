import { describe, expect, it } from "vitest";
import { addDays } from "@/domain/day/day";
import { monthsAround, toHijri } from "./hijri";

describe("hijri", () => {
  it("التعديل +1 و-1 لا يترك فجوة ولا تكرارًا", () => {
    for (const offset of [-1, 1]) {
      const offsets = { [monthsAround("2027-02-15")[1].key]: offset };
      let previous = toHijri("2027-01-01", offsets).day;
      for (let i = 1; i < 90; i++) {
        const day = toHijri(addDays("2027-01-01", i), offsets).day;
        expect(day === previous + 1 || day === 1).toBe(true);
        previous = day;
      }
    }
  });
});