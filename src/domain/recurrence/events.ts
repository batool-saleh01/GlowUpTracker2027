import type { CalendarEvent, DayKey } from "@/data/types";
import { addDays, diffDays } from "@/domain/day/day";
import { toHijri, type Offsets } from "@/domain/hijri/hijri";

type Parts = { y: number; m: number; d: number };
export type PartsOf = (day: DayKey, calendar: CalendarEvent["calendar"]) => Parts;

export function makeParts(offsets: Offsets): PartsOf {
  const cache = new Map<string, Parts>();
  return (day, calendar) => {
    const key = calendar + day;
    let parts = cache.get(key);
    if (!parts) {
      if (calendar === "hijri") {
        const h = toHijri(day, offsets);
        parts = { y: h.year, m: Number(h.key.split("-")[1]), d: h.day };
      } else {
        const [y, m, d] = day.split("-").map(Number);
        parts = { y, m, d };
      }
      cache.set(key, parts);
    }
    return parts;
  };
}

export function startsOn(e: CalendarEvent, day: DayKey, parts: PartsOf): boolean {
  if (e.repeat === "weekly") {
    const diff = diffDays(day, e.date);
    return diff >= 0 && diff % 7 === 0;
  }
  const [by, bm, bd] = e.date.split("-").map(Number);
  const p = parts(day, e.calendar);
  if ((p.y - by || p.m - bm || p.d - bd) < 0) return false;
  const same = (x: Parts) => e.repeat === "monthly" || (x.m === bm && (e.repeat === "yearly" || x.y === by));
  if (p.d === bd && same(p)) return true;
  if (p.d !== 1) return false;
  const previous = parts(addDays(day, -1), e.calendar);
  return previous.d < bd && same(previous);
}

export const eventsOn = (day: DayKey, events: CalendarEvent[], parts: PartsOf) =>
  events.filter((e) => !e.deletedAt &&
    Array.from({ length: e.lengthDays }, (_, i) => i).some((i) => startsOn(e, addDays(day, -i), parts)));

export function occurrences(from: DayKey, span: number, events: CalendarEvent[], parts: PartsOf) {
  return Array.from({ length: span }, (_, i) => addDays(from, i)).flatMap((day, i) =>
    events.filter((e) => !e.deletedAt && startsOn(e, day, parts))
      .map((event) => ({ day, event, remind: i <= event.remindDaysBefore })));
}

const occasion = (id: string, title: string, month: number, day: number): CalendarEvent => ({
  id: `occasion:${id}`, title, type: "religious", calendar: "hijri", date: `1-${month}-${day}`,
  lengthDays: 1, color: "#4A6B5D", repeat: "yearly", remindDaysBefore: 2, createdAt: 0, updatedAt: 0,
});

export const occasions: CalendarEvent[] = [
  occasion("muharram", "بداية شهر محرم الحرام", 1, 1),
  occasion("rajab", "بداية شهر رجب الحرام", 7, 1),
  occasion("qadah", "بداية ذي القعدة الحرام", 11, 1),
  occasion("hijjah", "بداية ذي الحجة الحرام", 12, 1),
  occasion("lastTen", "العشر الأواخر وليلة القدر", 9, 21),
  occasion("fitr", "عيد الفطر", 10, 1),
  occasion("adha", "عيد الأضحى", 12, 10),
];

const escape = (text: string) => text.replace(/\\/g, "\\\\").replace(/([;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
const compact = (day: DayKey) => day.replace(/-/g, "");

export function toICS(list: ReturnType<typeof occurrences>, stamp: Date) {
  const now = stamp.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const events = list.flatMap(({ day, event: e }) => {
    const time = e.time ? `T${e.time.replace(":", "")}00` : "";
    const type = time ? "" : ";VALUE=DATE";
    const end = addDays(day, time ? e.lengthDays - 1 : e.lengthDays);
    return [
      "BEGIN:VEVENT",
      `UID:${e.id}-${day}@glow-up-2027`,
      `DTSTAMP:${now}`,
      `DTSTART${type}:${compact(day)}${time}`,
      ...(!time || e.lengthDays > 1 ? [`DTEND${type}:${compact(end)}${time}`] : []),
      `SUMMARY:${escape(e.title)}`,
      ...(e.place ? [`LOCATION:${escape(e.place)}`] : []),
      ...(e.note ? [`DESCRIPTION:${escape(e.note)}`] : []),
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escape(e.title)}`,
      `TRIGGER:-P${e.remindDaysBefore}D`, "END:VALARM",
      "END:VEVENT",
    ];
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Glow Up 2027//AR", ...events, "END:VCALENDAR"].join("\r\n");
}