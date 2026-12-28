"use client";
import { useCallback, useState } from "react";
import { archiveHabit, getHabits, setHabitDone, setMood } from "@/data/habits";
import { useLive } from "@/data/useLive";
import { addDays, isEditable } from "@/domain/day/day";
import { habitsOn, weekStart } from "@/domain/recurrence/recurrence";
import { score } from "@/domain/score/score";
import { useToday } from "@/shared/stores/useToday";
import HabitForm, { categories } from "./HabitForm";

const moods = [[5, "😄"], [4, "🙂"], [3, "😐"], [2, "🙁"], [1, "😢"]] as const;
const weekday = new Intl.DateTimeFormat("ar-u-nu-latn", { weekday: "short", timeZone: "UTC" });
const btn = "min-h-11 min-w-11 rounded-xl border border-border px-3 transition duration-150 active:scale-[0.98] disabled:opacity-40 aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function HabitsPage() {
  const today = useToday();
  const data = useLive(getHabits, null);
  const [selected, setSelected] = useState("");
  const pin = useCallback((el: HTMLButtonElement | null) => el?.scrollIntoView({ inline: "center", block: "nearest" }), []);
  if (!today || !data) return null;

  const day = selected || today;
  const editable = isEditable(day, today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart(today), i));
  // يوم السبت يكون أمس من الأسبوع السابق
  const strip = today === week[0] ? [addDays(today, -1), ...week] : week;
  const list = habitsOn(day, data).filter((i) => i.habit.createdIn === "habits");
  const percentOn = (d: string) =>
    score(habitsOn(d, data)
      .filter((i) => i.habit.createdIn === "habits" && i.habit.category !== "deen")
      .map((i) => ({ done: i.done ? 1 : 0, target: 1, requirement: "required" as const })));
  const mood = data.moods.find((m) => m.day === day)?.value;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto scroll-smooth pb-1">
        {strip.map((d) => {
          const percent = d > today ? null : percentOn(d);
          const face = moods.find(([v]) => v === data.moods.find((m) => m.day === d)?.value)?.[1];
          return (
            <button key={d} ref={d === today ? pin : undefined} disabled={d > today} aria-pressed={d === day}
              className={`${btn} flex min-w-16 flex-col items-center py-2`} onClick={() => setSelected(d)}>
              <span>{weekday.format(new Date(`${d}T00:00:00Z`))}</span>
              <span className="font-data text-sm tabular-nums">{percent === null ? "—" : `${percent}%`}</span>
              <span>{face ?? "·"}</span>
            </button>
          );
        })}
      </div>

      {!editable && <p className="text-muted">هذا اليوم للقراءة فقط.</p>}
      <HabitForm today={today} />

      <ul className="space-y-2">
        {list.map(({ habit, done }) => (
          <li key={habit.id} className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3">
            <button className={btn} aria-pressed={done} aria-label={`إنجاز ${habit.name}`} disabled={!editable}
              onClick={() => void setHabitDone(day, today, habit.id, !done)}>✓</button>
            <span className="flex-1">{habit.name}</span>
            <span className="text-sm text-muted">{categories[habit.category]}</span>
            <button className="min-h-11 px-2 text-sm text-muted" onClick={() => void archiveHabit(habit.id, today)}>أرشفة</button>
          </li>
        ))}
      </ul>

      <section className="space-y-2 rounded-2xl border border-border bg-card p-4">
        <h2 className="font-bold">كيف كان يومك؟</h2>
        <div className="flex gap-2">
          {moods.map(([value, face]) => (
            <button key={value} className={btn} aria-pressed={mood === value} aria-label={`الشعور ${value} من 5`}
              disabled={!editable} onClick={() => void setMood(day, today, value)}>{face}</button>
          ))}
        </div>
      </section>
    </div>
  );
}