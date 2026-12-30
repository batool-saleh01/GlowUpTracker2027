import { db } from "./db";
import { uid } from "./id";
import { getSetting, setSetting } from "./settings";
import type { DayKey, Transaction } from "./types";

const OPENING = "money:opening";

export async function getMoney() {
  const all = (await db.transactions.orderBy("day").reverse().toArray()).filter((t) => !t.deletedAt);
  return { all, opening: await getSetting<number>(OPENING) };
}
export const setOpening = (minor: number) => setSetting(OPENING, minor);

export async function addTransaction(direction: Transaction["direction"], amountMinor: number, party: string, day: DayKey) {
  const now = Date.now();
  await db.transactions.add({ id: uid(), direction, amountMinor, currency: "ILS", party, day, createdAt: now, updatedAt: now });
}
export async function deleteTransaction(id: string) {
  await db.transactions.update(id, { deletedAt: Date.now(), updatedAt: Date.now() });
}