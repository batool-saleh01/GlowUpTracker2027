"use client";
import { useState, type FormEvent } from "react";
import { setCurrent } from "@/data/goals";
import type { DayKey, Goal } from "@/data/types";
import { goalProgress } from "@/domain/score/goal";
import { categories } from "@/features/habits/HabitForm";

const btn = "min-h-11 min-w-11 rounded-xl border border-border px-3 active:scale-[0.98]";

export default function GoalCard({ goal, today, onEdit }: { goal: Goal; today: DayKey; onEdit: () => void }) {
  const [value, setValue] = useState("");
  const percent = goalProgress(goal);
  const current = goal.current;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const n = Number(value.replace(",", "."));
    if (value.trim() === "" || !Number.isFinite(n)) return;
    await setCurrent(goal.id, n, today);
    setValue("");
  }

  return (
    <article className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <button className="min-h-11 w-full text-start" onClick={onEdit} aria-label={`تعديل ${goal.name}`}>
        <h2 className="font-bold">{goal.name}</h2>
        <span className="text-sm text-muted">{categories[goal.category]}{goal.tool ? ` · ${goal.tool}` : ""}</span>
      </button>
      {percent === null || current === undefined ? (
        <button className={btn} onClick={onEdit}>أضيفي قيمة البداية والهدف</button>
      ) : (
        <>
          <p>الهدف <span className="font-data text-3xl font-bold tabular-nums">{goal.target}</span></p>
          <p className="text-muted">الحالي <span className="font-data tabular-nums">{current}</span></p>
          <form onSubmit={submit} className="flex gap-2">
            <button type="button" className={btn} aria-label="إنقاص 1" onClick={() => void setCurrent(goal.id, +(current - 1).toFixed(2), today)}>-</button>
            <input className="min-h-11 w-full min-w-0 rounded-xl border border-border bg-card px-3 font-data" inputMode="decimal"
              aria-label="القيمة الجديدة" value={value} onChange={(e) => setValue(e.target.value)} />
            <button type="button" className={btn} aria-label="زيادة 1" onClick={() => void setCurrent(goal.id, +(current + 1).toFixed(2), today)}>+</button>
            <button type="submit" className={btn}>حفظ</button>
          </form>
          <div className="flex items-center gap-2">
            <progress className="h-2 flex-1 accent-primary" max={100} value={percent} aria-label="التقدم" />
            <span className="font-data text-sm tabular-nums">{percent}%</span>
          </div>
        </>
      )}
    </article>
  );
}