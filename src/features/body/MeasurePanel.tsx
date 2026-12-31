"use client";
import { useState, type FormEvent } from "react";
import { deleteMeasure, saveMeasure, setMeasureGoal } from "@/data/body";
import type { DayKey, Measurement, Trend } from "@/data/types";
import { compare, isUnusual, toShown, toStored, unitName, type Units } from "@/domain/bodyfat/body";

type Props = {
  measure: { key: string; name: string; sided: boolean };
  side?: Measurement["side"]; rows: Measurement[]; units: Units; goal: Trend; today: DayKey;
};
const field = "min-h-11 min-w-0 rounded-xl border border-border bg-card px-3 font-data";

export default function MeasurePanel({ measure, side, rows, units, goal, today }: Props) {
  const { key, name, sided } = measure;
  const [value, setValue] = useState("");
  const [day, setDay] = useState("");
  const [warned, setWarned] = useState(false);
  const [message, setMessage] = useState("");
  const [last, previous] = [rows.at(-1), rows.at(-2)];
  const change = last && previous ? compare(previous.value, last.value, goal, key) : null;
  const max = Math.max(...rows.map((r) => r.value));
  const min = Math.min(...rows.map((r) => r.value));
  const line = rows.map((r, i) => `${(i / Math.max(rows.length - 1, 1)) * 100},${35 - ((r.value - min) / (max - min || 1)) * 30}`).join(" ");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const stored = toStored(Number(value), key, units);
    if (!(stored > 0)) return setMessage("أدخلي رقمًا أكبر من صفر");
    if (isUnusual(key, stored) && !warned) {
      setWarned(true);
      return setMessage("القيمة غريبة. اضغطي حفظ مرة أخرى للتأكيد");
    }
    const saved = await saveMeasure(day || today, today, key, stored, side);
    setMessage(saved ? "" : "لا يُعدَّل قياس أقدم من أسبوع");
    setWarned(false);
    if (saved) setValue("");
  }

  return (
    <section className="space-y-2 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-bold">{name}{side ? (side === "left" ? " (يسار)" : " (يمين)") : ""}</h2>
      <p className="font-data text-2xl tabular-nums">
        {last ? `${toShown(last.value, key, units)} ${unitName(key, units)}` : "لم يُقَس"}
        {change && (
          <span className="ms-2" style={{ color: change.good === null ? undefined : change.good ? "light-dark(#15803D, #4ADE80)" : "light-dark(#B91C1C, #F87171)" }}>
            {change.arrow}
          </span>
        )}
      </p>
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <input className={`${field} w-24`} inputMode="decimal" aria-label="القيمة" value={value} onChange={(e) => { setValue(e.target.value); setWarned(false); }} />
        <input className={field} type="date" max={today} aria-label="التاريخ" value={day || today} onChange={(e) => setDay(e.target.value)} />
        <button type="submit" className="min-h-11 rounded-xl bg-primary px-4 text-on-primary">حفظ</button>
      </form>
      <p role="status" className="text-sm">{message}</p>
      {key !== "height" && (
        <select className={field} aria-label="اتجاه الهدف" value={goal} onChange={(e) => void setMeasureGoal(key, sided, e.target.value as Trend)}>
          <option value="down">إنقاص</option><option value="up">زيادة</option><option value="keep">ثبات</option>
        </select>
      )}
      {rows.length > 1 && (
        <svg viewBox="0 0 100 40" className="h-24 w-full" preserveAspectRatio="none" role="img" aria-label={`رسم ${name}`}>
          <polyline points={line} fill="none" className="stroke-primary" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      {[...rows].reverse().slice(0, 8).map((r) => (
        <div key={r.id} className="flex items-center justify-between text-sm">
          <span dir="ltr" className="font-data">{r.day}</span>
          <span className="font-data">{toShown(r.value, key, units)}</span>
          <button className="min-h-11 min-w-11 text-muted" aria-label={`حذف ${r.day}`} onClick={() => void deleteMeasure(r.id)}>×</button>
        </div>
      ))}
    </section>
  );
}