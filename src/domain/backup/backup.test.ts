import { describe, expect, it } from "vitest";
import { createBackup, parseBackup } from "./backup";

const names = ["settings", "goals"];
const good = createBackup({ settings: [{ key: "theme", value: "warm" }], goals: [{ id: "g" }] }, "2027-01-01");
const parse = (value: unknown) => parseBackup(JSON.stringify(value), names);

describe("النسخ الاحتياطي", () => {
  it("يعيد النسخة كما هي", () => {
    expect(parse(good)).toEqual({ ok: true, backup: good });
  });
  it("يرفض الملفات الخاطئة", () => {
    expect(parseBackup("{", names).ok).toBe(false);
    expect(parse({ ...good, app: "x" }).ok).toBe(false);
    expect(parse({ ...good, version: 2 }).ok).toBe(false);
    expect(parse({ ...good, tables: { settings: [] } }).ok).toBe(false);
    expect(parse({ ...good, tables: { settings: [], goals: [{}] } }).ok).toBe(false);
  });
});