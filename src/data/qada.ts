import { db } from "./db";

export const getRemaining = async () =>
  (await db.qadaDays.toArray()).filter((q) => !q.deletedAt && !q.madeUpOn).length;

export async function addManualQada(days: number) {
  if (!Number.isInteger(days) || days < 1 || days > 365) return;
  const now = Date.now();
  await db.qadaDays.bulkAdd(
    Array.from({ length: days }, (_, i) => ({ id: `manual:${now}:${i}`, createdAt: now, updatedAt: now })),
  );
}

export async function removeManualQada() {
  const last = (await db.qadaDays.toArray())
    .filter((q) => q.id.startsWith("manual:") && !q.deletedAt && !q.madeUpOn)
    .at(-1);
  if (last) await db.qadaDays.put({ ...last, deletedAt: Date.now(), updatedAt: Date.now() });
}