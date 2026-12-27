export type ID = string;
export type DayKey = string; // YYYY-MM-DD
export type Category = "work" | "health" | "deen" | "money" | "growth" | "social";
export type Prayer = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";
export interface Base { id: ID; createdAt: number; updatedAt: number; deletedAt?: number }

export interface PrayerLog extends Base { day: DayKey; prayer: Prayer; status: "onTime" | "qada" }
export interface RawatibLog extends Base { day: DayKey; rakaat: number }
export interface QuranLog extends Base { day: DayKey; kind: "recite" | "memorize"; unit: "page" | "ayah"; from?: number; to?: number; count: number }
export interface AdhkarLog extends Base { day: DayKey; period: "morning" | "evening"; done: boolean }
export interface FastLog extends Base { day: DayKey; fasted: boolean }
export interface QadaDay extends Base { ramadanYear?: number; missedDay?: DayKey; madeUpOn?: DayKey }

export type Schedule =
  | { kind: "daily" }
  | { kind: "weekdays"; days: number[] }
  | { kind: "weeklyOnce" }
  | { kind: "date"; calendar: "hijri" | "gregorian"; date: string }
  | { kind: "duration"; from: DayKey; length: number; unit: "day" | "week" | "month" };
export interface Habit extends Base { name: string; category: Category; archivedFrom?: DayKey; createdIn: "deen" | "habits" }
export interface HabitVersion extends Base { habitId: ID; from: DayKey; schedule: Schedule; weight: number }
export interface HabitLog extends Base { habitId: ID; day: DayKey; done: boolean }
export interface Mood extends Base { day: DayKey; value: 1 | 2 | 3 | 4 | 5 }

export type Droppable = "rawatib" | "sunnahFast" | "cleaning" | `habit:${ID}`;
export interface Mode extends Base { name: string; builtIn?: "excuse" | "travel" }
export interface ModeVersion extends Base { modeId: ID; from: DayKey; drops: Droppable[] }
export interface ModePeriod extends Base { modeId: ID; from: DayKey; to?: DayKey }
export interface HardDay extends Base { day: DayKey; optionalItems: Droppable[] }

export interface Goal extends Base { year: number; name: string; category: Category; tool?: string; start?: number; target?: number; current?: number }
export interface GoalEntry extends Base { goalId: ID; day: DayKey; value: number }
export interface Transaction extends Base { direction: "in" | "out"; amountMinor: number; currency: "ILS"; party: string; day: DayKey }
export interface List extends Base { name: string; order: number }
export interface ListItem extends Base { listId: ID; text: string; done: boolean; order: number }

export type Trend = "down" | "up" | "keep";
export interface BodyProfile extends Base { sex: "male" | "female"; birthYear: number; goal: Trend }
export interface MeasureType extends Base { key: string; sided: boolean; goal?: Trend }
export interface Measurement extends Base { day: DayKey; typeId: ID; side?: "left" | "right"; value: number }

export interface CalendarEvent extends Base {
  title: string; type: "religious" | "appointment" | "event"; calendar: "hijri" | "gregorian";
  date: string; time?: string; lengthDays: number; place?: string; note?: string; color: string;
  repeat: "none" | "weekly" | "monthly" | "yearly"; remindDaysBefore: number;
}
export type CleanRule =
  | { kind: "interval"; every: number; unit: "day" | "week" | "month" }
  | { kind: "weekdays"; days: number[] };
export interface CleaningTask extends Base { name: string; room: string; rule: CleanRule; firstDue: DayKey }
export interface CleaningLog extends Base { taskId: ID; dueOn: DayKey; doneOn: DayKey }

export interface Palette { background: string; card: string; primary: string; secondary: string; text: string }
export interface CustomTheme extends Base { name: string; light: Palette; dark: Palette }
export interface AppLock extends Base { pinHash: string; salt: string }

export interface Setting { key: string; value: unknown }
export interface HijriOffset { id: string; offset: number }