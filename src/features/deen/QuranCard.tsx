"use client";
import { useState, type FormEvent } from "react";
import { removeQuran, saveQuran } from "@/data/quran";
import type { DayKey, QuranLog } from "@/data/types";
import { quranCount } from "@/domain/score/quran";

type Props = { day: DayKey; today: DayKey; kind: QuranLog["kind"]; current?: QuranLog; last?: QuranLog };

const field = "min-h-11 w-full rounded-xl border border-border bg-card px-3 font-data";
const unitName = { page: "صفحة", ayah: "آية" };
const num = (v: string) => (v.trim() === "" ? undefined : Number(v));

export default function QuranCard({ day, today, kind, current, last }: Props) {
  const [unit, setUnit] = useState<QuranLog["unit"]>(current?.unit ?? last?.unit ?? "page");
  const [count, setCount] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const total = quranCount({ count: num(count), from: num(from), to: num(to) });

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (total === null) return;
    await saveQuran(day, today, { kind, unit, count: total, from: num(from), to: num(to) });
    setCount(""); setFrom(""); setTo("");
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-bold">{kind === "recite" ? "التلاوة" : "الحفظ"}</h2>
      <p className="text-sm text-muted">
        {last ? <>آخر مرة: <span dir="ltr" className="font-data">{last.day}</span> — {last.count} {unitName[last.unit]}</> : "لا يوجد تسجيل بعد"}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <input className={field} inputMode="decimal" aria-label="العدد" placeholder="كم قرأتِ؟" value={count} onChange={(e) => setCount(e.target.value)} />
        <select className={field} aria-label="الوحدة" value={unit} onChange={(e) => setUnit(e.target.value as QuranLog["unit"])}>
          <option value="page">صفحات</option>
          <option value="ayah">آيات</option>
        </select>
        <input className={field} inputMode="numeric" aria-label="من" placeholder="من (اختياري)" value={from} onChange={(e) => setFrom(e.target.value)} />
        <input className={field} inputMode="numeric" aria-label="إلى" placeholder="إلى (اختياري)" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={total === null} className="min-h-11 rounded-xl bg-primary px-4 text-on-primary active:scale-[0.98] disabled:opacity-40">حفظ</button>
        {current && (
          <>
            <span className="text-sm">هذا اليوم: {current.count} {unitName[current.unit]}</span>
            <button type="button" className="min-h-11 px-3 text-sm text-muted" onClick={() => void removeQuran(day, today, kind)}>مسح</button>
          </>
        )}
      </div>
    </form>
  );
}