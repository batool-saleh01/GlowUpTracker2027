"use client";
import { toggleHardDayItem } from "@/data/modes";
import type { DayKey, Droppable } from "@/data/types";

type Props = { day: DayKey; today: DayKey; items: [Droppable, string][]; selected: Droppable[]; disabled: boolean };

export default function HardDayPanel({ day, today, items, selected, disabled }: Props) {
  return (
    <details className="rounded-2xl border border-border bg-card p-4">
      <summary className="min-h-11 cursor-pointer font-bold">يوم صعب</summary>
      <p className="text-sm text-muted">حددي ما ليس ضروريًا في هذا اليوم.</p>
      {items.map(([id, label]) => (
        <label key={id} className="flex min-h-11 items-center gap-2">
          <input type="checkbox" disabled={disabled} checked={selected.includes(id)}
            onChange={() => void toggleHardDayItem(day, today, id)} />
          {label}
        </label>
      ))}
    </details>
  );
}