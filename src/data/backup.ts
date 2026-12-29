import { createBackup, type Backup } from "@/domain/backup/backup";
import { db } from "./db";

export const tableNames = () => db.tables.map((t) => t.name);

export async function exportBackup() {
  return db.transaction("r", db.tables, async () => {
    const entries = await Promise.all(db.tables.map(async (t) => [t.name, await t.toArray()] as const));
    return createBackup(Object.fromEntries(entries), new Date().toISOString());
  });
}

export async function importBackup(backup: Backup) {
  await db.transaction("rw", db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
      await table.bulkPut(backup.tables[table.name]);
    }
  });
}