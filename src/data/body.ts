import { canEdit } from "@/domain/bodyfat/body";
import { db } from "./db";
import { getSetting } from "./settings";
import type { BodyProfile, DayKey, Measurement, Trend } from "./types";

export async function getBody() {
  return {
    profile: await db.bodyProfiles.get("me"),
    types: await db.measureTypes.toArray(),
    values: (await db.measurements.orderBy("day").toArray()).filter((m) => !m.deletedAt),
    units: (await getSetting<"metric" | "imperial">("body:units")) ?? "metric",
  };
}

const stamp = () => ({ createdAt: Date.now(), updatedAt: Date.now() });

export const saveProfile = (sex: BodyProfile["sex"], birthYear: number, goal: Trend) =>
  db.bodyProfiles.put({ id: "me", sex, birthYear, goal, ...stamp() });

export const setMeasureGoal = (key: string, sided: boolean, goal: Trend) =>
  db.measureTypes.put({ id: key, key, sided, goal, ...stamp() });

export async function saveMeasure(day: DayKey, today: DayKey, typeId: string, value: number, side?: Measurement["side"]) {
  if (!(value > 0) || day > today) return false;
  const id = `${day}:${typeId}:${side ?? ""}`;
  const old = await db.measurements.get(id);
  if (old && !old.deletedAt && !canEdit(day, today)) return false;
  await db.measurements.put({ id, day, typeId, side, value, ...stamp() });
  return true;
}
export const deleteMeasure = (id: string) => db.measurements.update(id, { deletedAt: Date.now(), updatedAt: Date.now() });