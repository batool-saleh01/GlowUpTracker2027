import { db } from "./db";
import { getHabits } from "./habits";
import { getModeData } from "./modes";

export async function getMonthlyData() {
  const { moods, ...habits } = await getHabits();
  return {
    habits, moods, custom: await getModeData(),
    prayers: await db.prayerLogs.toArray(), rawatib: await db.rawatibLogs.toArray(),
    adhkar: await db.adhkarLogs.toArray(), quran: await db.quranLogs.toArray(),
    fasts: await db.fastLogs.toArray(), transactions: await db.transactions.toArray(),
    cleaning: await db.cleaningLogs.toArray(), goalEntries: await db.goalEntries.toArray(),
    weights: await db.measurements.where("typeId").equals("weight").toArray(),
    listItems: await db.listItems.toArray(), events: await db.events.toArray(),
  };
}
