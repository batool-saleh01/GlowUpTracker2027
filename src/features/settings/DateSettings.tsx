"use client";
import { getDayEndHour, getHijriOffsets, setHijriOffset, setSetting } from "@/data/settings";
import { useLive } from "@/data/useLive";
import { monthName, monthsAround, type Offsets } from "@/domain/hijri/hijri";
import { useToday } from "@/shared/stores/useToday";

const none: Offsets = {};
const btn = "size-11 rounded-xl border border-border active:scale-[0.98] disabled:opacity-40";

export default function DateSettings() {
  const today = useToday();
  const hour = useLive(getDayEndHour, 4);
  const offsets = useLive(getHijriOffsets, none);

  return (
    <section className="max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6">
      <label className="flex items-center justify-between gap-3">
        <span>نهاية اليوم (فجرًا)</span>
        <select value={hour} onChange={(e) => void setSetting("dayEndHour", Number(e.target.value))}
          className="min-h-11 rounded-xl border border-border bg-card px-3 font-data">
          {Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{i}:00</option>)}
        </select>
      </label>

      <h2 className="font-bold">تعديل التاريخ الهجري</h2>
      {today && monthsAround(today).map((m) => {
        const value = offsets[m.key] ?? 0;
        const name = `${monthName(m)} ${m.year}`;
        return (
          <div key={m.key} className="flex items-center gap-2">
            <span className="flex-1">{name}</span>
            <button className={btn} aria-label={`إنقاص ${name}`} disabled={value <= -2}
              onClick={() => void setHijriOffset(m.key, value - 1)}>-</button>
            <output dir="ltr" className="w-8 text-center font-data tabular-nums">{value > 0 ? `+${value}` : value}</output>
            <button className={btn} aria-label={`زيادة ${name}`} disabled={value >= 2}
              onClick={() => void setHijriOffset(m.key, value + 1)}>+</button>
          </div>
        );
      })}
    </section>
  );
}