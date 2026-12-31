"use client";
import { useState } from "react";
import { exportBackup } from "@/data/backup";
import { toCSV } from "@/domain/backup/csv";

const tables = { transactions: "المال", prayerLogs: "الصلوات", habitLogs: "إنجاز العادات", habits: "العادات", goals: "الأهداف", measurements: "القياسات", moods: "المزاج" };
const field = "min-h-11 rounded-xl border border-border bg-card px-3";

export default function CsvExport() {
  const [table, setTable] = useState("transactions");

  async function download() {
    const rows = (await exportBackup()).tables[table];
    // العلامة الأولى تجعل Excel يقرأ العربية صحيحة
    const url = URL.createObjectURL(new Blob(["\uFEFF" + toCSV(rows)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `glow-up-${table}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="flex max-w-xl flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-6">
      <h2 className="w-full font-bold">تصدير CSV / Excel</h2>
      <select className={field} aria-label="الجدول" value={table} onChange={(e) => setTable(e.target.value)}>
        {Object.entries(tables).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
      <button className={field} onClick={() => void download()}>تصدير</button>
    </section>
  );
}