export const BACKUP_VERSION = 1;
const APP = "glow-up-2027";

type Row = Record<string, unknown>;
export type Backup = { app: typeof APP; version: number; exportedAt: string; tables: Record<string, Row[]> };
export type Parsed = { ok: true; backup: Backup } | { ok: false; error: string };

export const createBackup = (tables: Backup["tables"], exportedAt: string): Backup =>
  ({ app: APP, version: BACKUP_VERSION, exportedAt, tables });

const isObject = (v: unknown): v is Row => typeof v === "object" && v !== null && !Array.isArray(v);
const fail = (error: string): Parsed => ({ ok: false, error });

export function parseBackup(text: string, tableNames: string[]): Parsed {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail("الملف ليس JSON صالحًا");
  }
  if (!isObject(raw) || raw.app !== APP || !isObject(raw.tables)) return fail("هذا ليس ملف نسخة من التطبيق");
  if (raw.version !== BACKUP_VERSION) return fail("إصدار النسخة غير مدعوم");

  const tables = raw.tables;
  for (const name of tableNames) {
    const key = name === "settings" ? "key" : "id";
    const rows = tables[name];
    if (!Array.isArray(rows) || !rows.every((r) => isObject(r) && typeof r[key] === "string"))
      return fail(`جدول ناقص أو تالف: ${name}`);
  }
  if (Object.keys(tables).some((name) => !tableNames.includes(name))) return fail("الملف فيه جداول غير معروفة");
  return { ok: true, backup: raw as Backup };
}