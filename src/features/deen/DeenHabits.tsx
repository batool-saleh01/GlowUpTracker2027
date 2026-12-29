"use client";
import { useState } from "react";
import { archiveHabit, setHabitDone } from "@/data/habits";
import type { DayKey, HabitVersion } from "@/data/types";
import type { Dropped } from "@/domain/modes/drops";
import { versionOn, type habitsOn } from "@/domain/recurrence/recurrence";
import HabitForm from "@/features/habits/HabitForm";
import { btn, card } from "./ui";

type Props = { day: DayKey; today: DayKey; items: ReturnType<typeof habitsOn>; versions: HabitVersion[]; dropped: Dropped };

export default function DeenHabits({ day, today, items, versions, dropped }: Props) {
  const [editId, setEditId] = useState("");
  const habit = items.find((i) => i.habit.id === editId)?.habit;
  const schedule = habit && versionOn(versions, habit.id, today)?.schedule;
  const first = (id: string) => versions.filter((v) => v.habitId === id).map((v) => v.from).sort()[0];

  return (
    <section className="space-y-3">
      <h2 className="font-bold">عباداتي المضافة</h2>
      {habit && schedule ? (
        <HabitForm key={habit.id} today={today} createdIn="deen" editing={{ habit, schedule }} onDone={() => setEditId("")} />
      ) : (
        <HabitForm key="new" today={today} createdIn="deen" />
      )}
      {items.map(({ habit: h, done }) => {
        const reason = dropped.get(`habit:${h.id}`);
        return (
          <div key={h.id} className={`${card} flex flex-wrap items-center gap-2 ${reason ? "opacity-50" : ""}`}>
            <button className={btn} aria-pressed={done} aria-label={`إنجاز ${h.name}`} disabled={!!reason}
              onClick={() => void setHabitDone(day, today, h.id, !done)}>✓</button>
            <span className="flex-1">{h.name}</span>
            <span className="text-sm text-muted">
              {reason ? `ساقطة: ${reason}` : <>أضيفت <span dir="ltr" className="font-data">{first(h.id)}</span></>}
            </span>
            <button className="min-h-11 px-2 text-sm text-muted" onClick={() => setEditId(h.id)}>تعديل</button>
            <button className="min-h-11 px-2 text-sm text-muted" onClick={() => void archiveHabit(h.id, today)}>أرشفة</button>
          </div>
        );
      })}
    </section>
  );
}