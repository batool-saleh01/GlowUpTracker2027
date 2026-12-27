import { db } from "./db";
import { getHijriOffsets } from "./settings";

export async function getSunnahData() {
  const [fasts, periods, offsets, ...firsts] = await Promise.all([
    db.fastLogs.toArray(),
    db.modePeriods.toArray(),
    getHijriOffsets(),
    db.prayerLogs.orderBy("day").first(),
    db.adhkarLogs.orderBy("day").first(),
    db.quranLogs.orderBy("day").first(),
    db.fastLogs.orderBy("day").first(),
  ]);
  // أول يوم استُخدم فيه التطبيق، فلا نحسب ما قبله
  const first = firsts.flatMap((r) => (r ? [r.day] : [])).sort()[0];
  return { fasts, periods, offsets, first };
}