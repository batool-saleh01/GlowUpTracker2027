import { db } from "./db";
import { uid } from "./id";
import type { CleanRule, DayKey } from "./types";

export async function getCleaning() {
  const [tasks, logs, periods] = await Promise.all([
    db.cleaningTasks.toArray(), db.cleaningLogs.toArray(), db.modePeriods.toArray(),
  ]);
  return { tasks, logs, periods };
}

export async function addTask(name: string, room: string, rule: CleanRule, firstDue: DayKey) {
  const now = Date.now();
  await db.cleaningTasks.add({ id: uid(), name, room, rule, firstDue, createdAt: now, updatedAt: now });
}

export async function markDone(taskId: string, dueOn: DayKey, today: DayKey) {
  const now = Date.now();
  await db.cleaningLogs.add({ id: uid(), taskId, dueOn, doneOn: today, createdAt: now, updatedAt: now });
}

export async function undoDone(taskId: string, today: DayKey) {
  const now = Date.now();
  await db.cleaningLogs.where("taskId").equals(taskId)
    .and((l) => l.doneOn === today && !l.deletedAt)
    .modify({ deletedAt: now, updatedAt: now });
}

export async function deleteTask(id: string) {
  await db.cleaningTasks.update(id, { deletedAt: Date.now(), updatedAt: Date.now() });
}