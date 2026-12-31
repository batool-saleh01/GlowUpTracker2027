import { describe, expect, it } from "vitest";
import type { CalendarEvent } from "@/data/types";
import { addDays } from "@/domain/day/day";
import { toHijri } from "@/domain/hijri/hijri";
import { makeParts, occurrences, startsOn, toICS } from "./events";

const event = (patch: Partial<CalendarEvent>): CalendarEvent => ({
  id: "e", title: "موعد, مهم", type: "event", calendar: "gregorian", date: "2027-01-31",
  lengthDays: 1, color: "#000000", repeat: "monthly", remindDaysBefore: 2, createdAt: 1, updatedAt: 1, ...patch,
});
const parts = makeParts({});

describe("التقويم", () => {
  it("يوم 31 يأتي أول الشهر التالي", () => {
    expect(startsOn(event({}), "2027-02-28", parts)).toBe(false);
    expect(startsOn(event({}), "2027-03-01", parts)).toBe(true);
  });
  it("يوم 30 الهجري في شهر من 29", () => {
    let day = "2027-01-01";
    while (!(toHijri(day, {}).day === 1 && toHijri(addDays(day, -1), {}).day === 29)) day = addDays(day, 1);
    const previous = toHijri(addDays(day, -1), {});
    const date = `${previous.year}-${previous.key.split("-")[1]}-30`;
    expect(startsOn(event({ calendar: "hijri", date, repeat: "none" }), day, parts)).toBe(true);
  });
  it("يصدّر التذكير ويهرّب الفاصلة", () => {
    const text = toICS(occurrences("2027-01-31", 1, [event({})], parts), new Date(0));
    expect(text).toContain("DTSTART;VALUE=DATE:20270131");
    expect(text).toContain("TRIGGER:-P2D");
    expect(text).toContain("موعد\\, مهم");
  });
});