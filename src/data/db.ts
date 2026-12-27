import Dexie, { type EntityTable } from "dexie";
import type * as T from "./types";

type Table<E extends { id: string }> = EntityTable<E, "id">;

export const db = new Dexie("glow-up-2027") as Dexie & {
  settings: EntityTable<T.Setting, "key">; hijriOffsets: Table<T.HijriOffset>;
  prayerLogs: Table<T.PrayerLog>; rawatibLogs: Table<T.RawatibLog>; quranLogs: Table<T.QuranLog>;
  adhkarLogs: Table<T.AdhkarLog>; fastLogs: Table<T.FastLog>; qadaDays: Table<T.QadaDay>;
  habits: Table<T.Habit>; habitVersions: Table<T.HabitVersion>; habitLogs: Table<T.HabitLog>; moods: Table<T.Mood>;
  modes: Table<T.Mode>; modeVersions: Table<T.ModeVersion>; modePeriods: Table<T.ModePeriod>; hardDays: Table<T.HardDay>;
  goals: Table<T.Goal>; goalEntries: Table<T.GoalEntry>; transactions: Table<T.Transaction>;
  lists: Table<T.List>; listItems: Table<T.ListItem>;
  bodyProfiles: Table<T.BodyProfile>; measureTypes: Table<T.MeasureType>; measurements: Table<T.Measurement>;
  events: Table<T.CalendarEvent>; cleaningTasks: Table<T.CleaningTask>; cleaningLogs: Table<T.CleaningLog>;
  customThemes: Table<T.CustomTheme>; appLocks: Table<T.AppLock>;
};

db.version(1).stores({
  settings: "key", hijriOffsets: "id",
  prayerLogs: "id, day", rawatibLogs: "id, day", quranLogs: "id, day",
  adhkarLogs: "id, day", fastLogs: "id, day", qadaDays: "id, missedDay",
  habits: "id", habitVersions: "id, habitId", habitLogs: "id, day, habitId", moods: "id, day",
  modes: "id", modeVersions: "id, modeId", modePeriods: "id, modeId, from", hardDays: "id, day",
  goals: "id, year", goalEntries: "id, goalId", transactions: "id, day",
  lists: "id, order", listItems: "id, listId",
  bodyProfiles: "id", measureTypes: "id", measurements: "id, day, typeId",
  events: "id", cleaningTasks: "id", cleaningLogs: "id, taskId",
  customThemes: "id", appLocks: "id",
});