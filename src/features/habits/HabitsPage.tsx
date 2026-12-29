"use client";
import { useCallback, useState } from "react";
import { archiveHabit, getHabits, setHabitDone, setMood } from "@/data/habits";
import { getModeData } from "@/data/modes";
import type { Droppable } from "@/data/types";
import { useLive } from "@/data/useLive";
import { addDays, isEditable } from "@/domain/day/day";
import { droppedOn } from "@/domain/modes/drops";
import { habitsOn, versionOn, weekStart } from "@/domain/recurrence/recurrence";
import { habitPercent } from "@/domain/score/habits";
import { useToday } from "@/shared/stores/useToday";
import HabitForm, { categories } from "./HabitForm";
import HardDayPanel from "./HardDayPanel";

const load = async () => ({ ...(await getHabits()), custom: await getModeData() });
const moods = [[5, "😄"], [4, "🙂"], [3, "😐"], [2, "🙁"], [1, "😢"]] as const;
const weekday = new Intl.DateTimeFormat("ar-u-nu-latn", { weekday: "short", timeZone: "UTC" });
const btn = "min-h-11 min-w-11 rounded-xl border border-border px-3 transition duration-150 active:scale-[0.98] disabled:opacity-40 aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function HabitsPage() {
  const today = useToday();
  const data = useLive(load, null);
  const [selected, setSelected] = useState("");
  const [editId, setEditId] = useState("");
  const pin = useCallback((el: HTMLButtonElement | null) => el?.scrollIntoView({ inline: "center", block: "nearest" }), []);
  if (!today || !data) return null;

  const day = selected || today;
  const editable = isEditable(day, today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart(today), i));
  // يوم السبت يكون أمس من الأسبوع السابق
  const strip = today === week[0] ? [addDays(today, -1), ...week] : week;
  const list = habitsOn(day, data).filter((i) => i.habit.createdIn === "habits");
  const dropped = droppedOn(day, data.custom);
  const mood = data.moods.find((m) => m.day === day)?.value;

  const habit = data.habits.find((h) => h.id === editId);
  const schedule = habit && versionOn(data.versions, habit.id, today)?.schedule;
  const hardItems: [Droppable, string][] = [
    ["rawatib", "الرواتب"],
    ["sunnahFast", "صيام السنن"],
    ...habitsOn(day, data).map((i): [Droppable, string] => [`habit:${i.habit.id}`, i.habit.name]),
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto scroll-smooth pb-1">
        {strip.map((d) => {
          const percent = d > today ? null : habitPercent(d, data, droppedOn(d, data.custom));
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
      {habit && schedule ? (
        <HabitForm key={habit.id} today={today} createdIn="habits" editing={{ habit, schedule }} onDone={() => setEditId("")} />
      ) : (
        <HabitForm key="new" today={today} createdIn="habits" />
      )}

      <ul className="space-y-2">
        {list.map(({ habit: h, done }) => {
          const reason = dropped.get(`habit:${h.id}`);
          return (
            <li key={h.id} className={`flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3 ${reason ? "opacity-50" : ""}`}>
              <button className={btn} aria-pressed={done} aria-label={`إنجاز ${h.name}`} disabled={!editable || !!reason}
                onClick={() => void setHabitDone(day, today, h.id, !done)}>✓</button>
              <span className="flex-1">{h.name}</span>
              <span className="text-sm text-muted">{reason ? `ساقطة: ${reason}` : categories[h.category]}</span>
              <button className="min-h-11 px-2 text-sm text-muted" onClick={() => setEditId(h.id)}>تعديل</button>
              <button className="min-h-11 px-2 text-sm text-muted" onClick={() => void archiveHabit(h.id, today)}>أرشفة</button>
            </li>
          );
        })}
      </ul>

      <HardDayPanel day={day} today={today} items={hardItems} disabled={!editable}
        selected={data.custom.hardDays.find((h) => h.day === day)?.optionalItems ?? []} />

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