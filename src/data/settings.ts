import { db } from "./db";

export async function getSetting<V>(key: string): Promise<V | undefined> {
  return (await db.settings.get(key))?.value as V | undefined;
}
export async function setSetting(key: string, value: unknown) {
  await db.settings.put({ key, value });
}
export const getDayEndHour = async () => (await getSetting<number>("dayEndHour")) ?? 4;

export const getHijriOffsets = async (): Promise<Record<string, number>> =>
  Object.fromEntries((await db.hijriOffsets.toArray()).map((o) => [o.id, o.offset]));

export async function setHijriOffset(id: string, offset: number) {
  await db.hijriOffsets.put({ id, offset });
}