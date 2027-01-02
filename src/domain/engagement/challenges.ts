import type { DayKey } from "@/data/types";
import { diffDays } from "@/domain/day/day";

export const challenges = ["صفحة قرآن يوميًا", "أذكار الصباح في وقتها", "مشي 20 دقيقة",
  "لا هاتف في أول نصف ساعة من اليوم", "رسالة أو اتصال بشخص تحبينه"];
export type Challenge = { name: string; start: DayKey; done: DayKey[] };

export const challengeDay = (c: Challenge, today: DayKey) => diffDays(today, c.start) + 1;
export const toggleDay = (c: Challenge, day: DayKey): Challenge =>
  ({ ...c, done: c.done.includes(day) ? c.done.filter((d) => d !== day) : [...c.done, day] });