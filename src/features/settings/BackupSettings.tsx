"use client";
import { useState, type ChangeEvent } from "react";
import { exportBackup, importBackup, tableNames } from "@/data/backup";
import { getReminder } from "@/data/prefs";
import { setSetting } from "@/data/settings";
import { useLive } from "@/data/useLive";
import { parseBackup, type Backup } from "@/domain/backup/backup";
import { dayKeyOf } from "@/domain/day/day";
import { useAppearance } from "@/shared/stores/appearance";

const btn = "min-h-11 rounded-xl border border-border px-4 active:scale-[0.98]";

export default function BackupSettings() {
  const reminder = useLive(getReminder, null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState("");

  async function download() {
    const blob = new Blob([JSON.stringify(await exportBackup())], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `glow-up-backup-${dayKeyOf(new Date(), 0)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    await setSetting("backup:last", dayKeyOf(new Date()));
  }

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    const result = parseBackup(await file.text(), tableNames());
    input.value = "";
    setPending(result.ok ? result.backup : null);
    setMessage(result.ok ? "" : result.error);
  }

  async function restore() {
    if (!pending) return;
    try {
      await importBackup(pending);
      await useAppearance.getState().load();
      setMessage("تمت الاستعادة");
    } catch {
      setMessage("فشلت الاستعادة، ولم تتغير بياناتك");
    }
    setPending(null);
  }

  async function protect() {
    const granted = await navigator.storage?.persist?.();
    setMessage(granted ? "التخزين محمي من المسح التلقائي" : "المتصفح لم يمنح الحماية بعد");
  }

  return (
    <section className="max-w-xl space-y-3 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-bold">النسخ الاحتياطي</h2>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => void download()}>تصدير JSON</button>
        <button className={btn} onClick={() => void protect()}>حماية البيانات</button>
      </div>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={reminder?.enabled ?? false} onChange={(e) => void setSetting("backup:remind", e.target.checked)} />
        ذكّريني كل أسبوع
      </label>
      <label className="block">
        <span className="mb-1 block">استيراد نسخة</span>
        <input type="file" accept="application/json,.json" className="min-h-11" onChange={(e) => void pick(e)} />
      </label>
      {pending && (
        <div className="space-y-2 rounded-xl border-2 border-secondary p-3">
          <p>نسخة بتاريخ <span dir="ltr" className="font-data">{pending.exportedAt.slice(0, 10)}</span>. ستحل محل كل بياناتك الحالية.</p>
          <div className="flex gap-2">
            <button className={btn} onClick={() => void restore()}>استبدال البيانات</button>
            <button className={btn} onClick={() => setPending(null)}>إلغاء</button>
          </div>
        </div>
      )}
      <p role="status">{message}</p>
    </section>
  );
}