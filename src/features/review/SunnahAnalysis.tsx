"use client";
import { useState } from "react";
import { getSunnahData } from "@/data/review";
import { useLive } from "@/data/useLive";
import { sunnahStats, type SunnahKind } from "@/domain/analytics/sunnah";
import { useToday } from "@/shared/stores/useToday";

const names: Record<SunnahKind, string> = {
  shawwal: "الست من شوال", dhulHijjah: "أول 9 من ذي الحجة", whiteDays: "الأيام البيض",
  tasua: "تاسوعاء وعاشوراء", mondayThursday: "الاثنين والخميس",
};
const btn = "min-h-11 rounded-xl border border-border px-4 active:scale-[0.98] aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function SunnahAnalysis() {
  const today = useToday();
  const data = useLive(getSunnahData, null);
  const [scope, setScope] = useState<"month" | "year">("month");
  if (!today || !data) return null;

  const stats = sunnahStats({ ...data, from: data.first ?? today, today, scope });
  const rows = Object.entries(stats.kinds) as [SunnahKind, { fasted: number; available: number }][];

  return (
    <section className="max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6">
      <h1 className="text-2xl font-bold">صيام السنن</h1>
      <div className="flex gap-2">
        <button className={btn} aria-pressed={scope === "month"} onClick={() => setScope("month")}>هذا الشهر</button>
        <button className={btn} aria-pressed={scope === "year"} onClick={() => setScope("year")}>هذه السنة الهجرية</button>
      </div>
      <p>أيام صمتِها: <span className="font-data text-2xl tabular-nums">{stats.days}</span></p>
      {rows.length === 0 && <p className="text-muted">لا توجد أيام سنن منتهية في هذه الفترة بعد.</p>}
      {rows.map(([kind, c]) => (
        <div key={kind} className="space-y-1">
          <div className="flex justify-between">
            <span>{names[kind]}</span>
            <span dir="ltr" className="font-data tabular-nums">{c.fasted} / {c.available}</span>
          </div>
          <progress className="h-2 w-full accent-primary" max={c.available} value={c.fasted} aria-label={names[kind]} />
        </div>
      ))}
    </section>
  );
}