import { summarizeMonth } from "@/domain/analytics/monthly";
import { addDays } from "@/domain/day/day";
import type { Challenge } from "@/domain/engagement/challenges";
import type { Custom } from "@/domain/engagement/phrases";
import { getMonthlyData } from "./monthly";
import { getSetting } from "./settings";
import type { DayKey } from "./types";

export const getEngagement = async () => ({
  phrasesOn: (await getSetting<boolean>("phrases:on")) ?? true,
  challengesOn: (await getSetting<boolean>("challenges:on")) ?? false,
  custom: (await getSetting<Custom[]>("phrases:custom")) ?? [],
  challenge: await getSetting<Challenge | null>("challenge"),
});

/** تقدم آخر 7 أيام منتهية */
export async function getProgress(today: DayKey) {
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 7));
  const data = await getMonthlyData();
  const summary = summarizeMonth(week, data, today);
  return { progress: summary.used ? summary.deen : null, offsets: data.habits.offsets };
}