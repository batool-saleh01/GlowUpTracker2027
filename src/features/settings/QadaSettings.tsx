"use client";
import { useState, type FormEvent } from "react";
import { addManualQada, getRemaining, removeManualQada } from "@/data/qada";
import { useLive } from "@/data/useLive";

const btn = "min-h-11 rounded-xl border border-border px-4 active:scale-[0.98]";

export default function QadaSettings() {
  const remaining = useLive(getRemaining, 0);
  const [days, setDays] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    await addManualQada(Number(days));
    setDays("");
  }

  return (
    <form onSubmit={submit} className="max-w-xl space-y-3 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-bold">قضاء سابق للتطبيق</h2>
      <p>المتبقي كله: <span className="font-data tabular-nums">{remaining}</span></p>
      <div className="flex flex-wrap gap-2">
        <input className="min-h-11 w-32 rounded-xl border border-border bg-card px-3 font-data" inputMode="numeric"
          aria-label="عدد الأيام" placeholder="عدد الأيام" value={days} onChange={(e) => setDays(e.target.value)} />
        <button type="submit" className={btn}>إضافة</button>
        <button type="button" className={btn} onClick={() => void removeManualQada()}>إنقاص يوم يدوي</button>
      </div>
    </form>
  );
}