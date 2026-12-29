"use client";
import { setAdhkar, setPrayer, setRawatib, type getDeen } from "@/data/deen";
import type { DayKey, Prayer } from "@/data/types";
import { btn, card } from "./ui";

const prayers: [Prayer, string][] = [["fajr", "الفجر"], ["dhuhr", "الظهر"], ["asr", "العصر"], ["maghrib", "المغرب"], ["isha", "العشاء"]];

type Props = {
  day: DayKey;
  today: DayKey;
  data: Awaited<ReturnType<typeof getDeen>>;
  excuse: boolean;
  travel: boolean;
  target: number;
  rawatibReason?: string;
  highlight: "morning" | "evening" | null;
};

export default function PrayerCards({ day, today, data, excuse, travel, target, rawatibReason, highlight }: Props) {
  const off = excuse || !!rawatibReason;
  const note = excuse ? "معفاة: عذر شرعي" : rawatibReason ? `ساقطة: ${rawatibReason}` : travel ? "اختيارية في السفر" : "";

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {prayers.map(([id, name]) => {
        const status = data.prayers.find((p) => p.prayer === id)?.status;
        return (
          <section key={id} className={`${card} ${excuse ? "opacity-50" : ""}`}>
            <h2 className="mb-2 font-bold">{name}</h2>
            {excuse ? <p className="text-muted">معفاة: عذر شرعي</p> : (
              <div className="flex flex-wrap gap-2">
                {([["onTime", "أداء"], ["qada", "قضاء"]] as const).map(([value, label]) => (
                  <button key={value} className={btn} aria-pressed={status === value}
                    onClick={() => void setPrayer(day, today, id, status === value ? null : value)}>{label}</button>
                ))}
                {travel && <span className="self-center text-sm text-muted">سفر: قصر وجمع</span>}
              </div>
            )}
          </section>
        );
      })}

      <section className={`${card} ${off ? "opacity-50" : ""}`}>
        <h2 className="mb-2 font-bold">الرواتب</h2>
        <div className="flex items-center gap-3">
          <button className={btn} aria-label="إنقاص ركعتين" disabled={off || data.rakaat <= 0}
            onClick={() => void setRawatib(day, today, data.rakaat - 2)}>-</button>
          <span dir="ltr" className="font-data tabular-nums">{data.rakaat} / {target}</span>
          <button className={btn} aria-label="زيادة ركعتين" disabled={off || data.rakaat >= target}
            onClick={() => void setRawatib(day, today, data.rakaat + 2)}>+</button>
        </div>
        {note && <p className="mt-2 text-sm text-muted">{note}</p>}
      </section>

      <section className={card}>
        <h2 className="mb-2 font-bold">الأذكار</h2>
        <div className="flex gap-2">
          {([["morning", "الصباح"], ["evening", "المساء"]] as const).map(([period, label]) => {
            const done = data.adhkar.some((a) => a.period === period && a.done);
            return (
              <button key={period} className={`${btn} ${highlight === period ? "ring-2 ring-secondary" : ""}`}
                aria-pressed={done} onClick={() => void setAdhkar(day, today, period, !done)}>{label}</button>
            );
          })}
        </div>
      </section>
    </div>
  );
}