import { db } from "./db";

export async function getModeData() {
  const [modes, versions, periods, hardDays] = await Promise.all([
    db.modes.toArray(), db.modeVersions.toArray(), db.modePeriods.toArray(), db.hardDays.toArray(),
  ]);
  return { modes, versions, periods, hardDays };
}