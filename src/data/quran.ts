import { isEditable } from "@/domain/day/day";
import { db } from "./db";
import type { DayKey, QuranLog } from "./types";

export type QuranEntry = Pick<QuranLog, "kind" | "unit" | "count" | "from" | "to">;

export async function getQuran(day: DayKey) {
  const logs = (await db.quranLogs.where("day").belowOrEqual(day).sortBy("day")).filter((l) => !l.deletedAt);
  const last = (kind: QuranLog["kind"]) => logs.filter((l) => l.kind === kind).at(-1);
  return {
    day,
    today: logs.filter((l) => l.day === day),
    last: { recite: last("recite"), memorize: last("memorize") },
  };
}

export async function saveQuran(day: DayKey, today: DayKey, entry: QuranEntry) {
  if (!isEditable(day, today)) throw new Error("هذا اليوم للقراءة فقط");
  const id = `${day}:${entry.kind}`;
  const old = await db.quranLogs.get(id);
  await db.quranLogs.put({ ...entry, id, day, createdAt: old?.createdAt ?? Date.now(), updatedAt: Date.now() });
}

export async function removeQuran(day: DayKey, today: DayKey, kind: QuranLog["kind"]) {
  if (!isEditable(day, today)) throw new Error("هذا اليوم للقراءة فقط");
  await db.quranLogs.update(`${day}:${kind}`, { deletedAt: Date.now(), updatedAt: Date.now() });
}