import { isValidRange } from "@/domain/score/goal";
import { db } from "./db";
import { uid } from "./id";
import { getSetting } from "./settings";
import type { Category, DayKey, Goal } from "./types";

export const YEAR = 2027;

export async function getGoalsData() {
  const goals = (await db.goals.where("year").equals(YEAR).toArray())
    .filter((g) => !g.deletedAt)
    .sort((a, b) => a.createdAt - b.createdAt);
  return { goals, motto: (await getSetting<string>(`motto:${YEAR}`)) ?? "" };
}

export async function addGoal(name: string, category: Category) {
  const now = Date.now();
  const goal: Goal = { id: uid(), year: YEAR, name, category, createdAt: now, updatedAt: now };
  await db.goals.add(goal);
  return goal;
}

export type GoalDetails = Pick<Goal, "name" | "category" | "tool" | "start" | "target">;

export async function updateGoal(id: string, details: GoalDetails) {
  if (!isValidRange(details.start, details.target)) throw new Error("قيمة الهدف تساوي قيمة البداية");
  await db.transaction("rw", db.goals, db.goalEntries, async () => {
    const goal = await db.goals.get(id);
    const hasEntries = (await db.goalEntries.where("goalId").equals(id).count()) > 0;
    await db.goals.update(id, { ...details, current: hasEntries ? goal?.current : details.start, updatedAt: Date.now() });
  });
}

export async function setCurrent(goalId: string, value: number, day: DayKey) {
  const now = Date.now();
  await db.transaction("rw", db.goals, db.goalEntries, async () => {
    await db.goals.update(goalId, { current: value, updatedAt: now });
    await db.goalEntries.add({ id: uid(), goalId, day, value, createdAt: now, updatedAt: now });
  });
}

export async function deleteGoal(id: string) {
  await db.goals.update(id, { deletedAt: Date.now(), updatedAt: Date.now() });
}