import type { AdhkarLog, CalendarEvent, CleaningLog, DayKey, FastLog, GoalEntry, ListItem, Measurement, Mood, PrayerLog, QuranLog, RawatibLog, Transaction } from "@/data/types";
import { addDays } from "@/domain/day/day";
import { toHijri, type Offsets } from "@/domain/hijri/hijri";
import { droppedOn, type ModeData } from "@/domain/modes/drops";
import { activeModes, requirementFor } from "@/domain/modes/modes";
import { makeParts, occurrences } from "@/domain/recurrence/events";
import { habitsOn, type HabitData } from "@/domain/recurrence/recurrence";
import { deenPercent } from "@/domain/score/deen";
import { habitPercent } from "@/domain/score/habits";

export type MonthlyData = {
  habits: HabitData; custom: ModeData; prayers: PrayerLog[]; rawatib: RawatibLog[]; adhkar: AdhkarLog[];
  quran: QuranLog[]; fasts: FastLog[]; moods: Mood[]; transactions: Transaction[]; cleaning: CleaningLog[];
  goalEntries: GoalEntry[]; weights: Measurement[]; listItems: ListItem[]; events: CalendarEvent[];
};
export type Items = Record<string, { done: number; total: number }>;

export function monthsBack(today: DayKey, calendar: "hijri" | "gregorian", count: number, offsets: Offsets) {
  const keyOf = (day: DayKey) => (calendar === "hijri" ? toHijri(day, offsets).key : day.slice(0, 7));
  let cursor = today;
  return Array.from({ length: count }, () => {
    const key = keyOf(cursor);
    let first = cursor;
    while (keyOf(addDays(first, -1)) === key) first = addDays(first, -1);
    const days: DayKey[] = [];
    for (let d = first; keyOf(d) === key; d = addDays(d, 1)) days.push(d);
    cursor = addDays(first, -1);
    return { key, days };
  });
}

export function average(values: (number | null)[]) {
  const real = values.filter((v): v is number => v !== null);
  return real.length ? Math.round(real.reduce((a, b) => a + b, 0) / real.length) : null;
}

const live = <T extends { deletedAt?: number }>(rows: T[]) => rows.filter((r) => !r.deletedAt);
const prayerNames = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };

export function summarizeMonth(days: DayKey[], data: MonthlyData, today: DayKey) {
  const inMonth = new Set(days);
  const recorded = [
    ...[data.prayers, data.rawatib, data.adhkar, data.quran, data.fasts, data.moods, data.habits.logs,
      data.transactions, data.goalEntries, data.weights].flatMap((rows) => live<{ day: DayKey; deletedAt?: number }>(rows).map((r) => r.day)),
    ...live(data.cleaning).map((l) => l.doneOn),
  ];
  const first = [...recorded].sort()[0];
  const used = recorded.some((d) => inMonth.has(d));
  const counted = used ? days.filter((d) => d >= first && d < today) : [];

  const items: Items = {};
  const tally = (name: string, done: number) => {
    const item = (items[name] ??= { done: 0, total: 0 });
    item.total++;
    item.done += done;
  };

  const scores = counted.map((day) => {
    const modes = activeModes(data.custom.periods, day);
    const dropped = droppedOn(day, data.custom);
    const prayers = live(data.prayers).filter((p) => p.day === day);
    const adhkar = live(data.adhkar).filter((a) => a.day === day && a.done);
    const rakaat = live(data.rawatib).find((r) => r.day === day)?.rakaat ?? 0;
    const quranDone = live(data.quran).some((q) => q.day === day);
    const scheduled = habitsOn(day, data.habits);
    const ramadan = toHijri(day, data.habits.offsets).key.endsWith("-9");

    if (requirementFor("fard", modes) === "required")
      Object.entries(prayerNames).forEach(([id, name]) => tally(name, prayers.some((p) => p.prayer === id) ? 1 : 0));
    if (requirementFor("rawatib", modes) === "required" && !dropped.has("rawatib")) tally("الرواتب", Math.min(rakaat / 8, 1));
    tally("أذكار الصباح", adhkar.some((a) => a.period === "morning") ? 1 : 0);
    tally("أذكار المساء", adhkar.some((a) => a.period === "evening") ? 1 : 0);
    tally("القرآن", quranDone ? 1 : 0);
    scheduled.filter((i) => i.counts && !dropped.has(`habit:${i.habit.id}`))
      .forEach((i) => tally(i.habit.name, i.done ? 1 : 0));

    return {
      deen: deenPercent({
        modes, dropped, rakaat, rakaatTarget: 8, quranDone,
        prayersDone: prayers.length,
        adhkarDone: adhkar.length,
        ramadanFasted: ramadan ? live(data.fasts).some((f) => f.day === day && f.fasted) : undefined,
        habits: scheduled.filter((i) => i.habit.createdIn === "deen" || i.habit.category === "deen")
          .map((i) => ({ id: i.habit.id, done: i.done, counts: i.counts })),
      }),
      habits: habitPercent(day, data.habits, dropped),
    };
  });

  const mine = <T extends { day: DayKey; deletedAt?: number }>(rows: T[]) => live(rows).filter((r) => inMonth.has(r.day));
  const money = (direction: "in" | "out") =>
    mine(data.transactions).filter((t) => t.direction === direction).reduce((s, t) => s + t.amountMinor, 0);
  const cleaning = live(data.cleaning).filter((l) => inMonth.has(l.doneOn));

  return {
    used,
    deen: used ? average(scores.map((s) => s.deen)) : 0,
    habits: used ? average(scores.map((s) => s.habits)) : 0,
    mood: average(mine(data.moods).map((m) => m.value)),
    pages: mine(data.quran).filter((q) => q.unit === "page").reduce((s, q) => s + q.count, 0),
    ayahs: mine(data.quran).filter((q) => q.unit === "ayah").reduce((s, q) => s + q.count, 0),
    fasts: mine(data.fasts).filter((f) => f.fasted).length,
    income: money("in"),
    expense: money("out"),
    cleaningDone: cleaning.length,
    cleaningLate: cleaning.filter((l) => l.doneOn > l.dueOn).length,
    goalUpdates: mine(data.goalEntries).length,
    weight: mine(data.weights).sort((a, b) => a.day.localeCompare(b.day)).at(-1)?.value ?? null,
    listDone: live(data.listItems).filter((i) => i.done && inMonth.has(new Date(i.updatedAt).toISOString().slice(0, 10))).length,
    events: occurrences(days[0], days.length, data.events, makeParts(data.habits.offsets)).length,
    items,
  };
}