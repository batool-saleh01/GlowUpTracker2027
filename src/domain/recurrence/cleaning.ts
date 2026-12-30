import type { CleaningLog, CleaningTask, DayKey } from "@/data/types";
import { addDays } from "@/domain/day/day";
import { durationEnd } from "./recurrence";

function weekdayFrom(day: DayKey, days: number[]): DayKey {
  for (let i = 0; i < 7; i++) {
    const next = addDays(day, i);
    if (days.includes(new Date(`${next}T00:00:00Z`).getUTCDay())) return next;
  }
  return day;
}

export function nextDue(task: CleaningTask, logs: CleaningLog[]): DayKey {
  const last = logs
    .filter((l) => !l.deletedAt && l.taskId === task.id)
    .sort((a, b) => a.doneOn.localeCompare(b.doneOn) || a.createdAt - b.createdAt)
    .at(-1);
  const rule = task.rule;
  if (rule.kind === "interval")
    return last ? durationEnd(last.doneOn, rule.every, rule.unit) : task.firstDue;
  if (!last) return weekdayFrom(task.firstDue, rule.days);
  // الأيام الثابتة: التنفيذ المبكر يغطي الموعد الذي كان منتظرًا
  const covered = last.doneOn > last.dueOn ? last.doneOn : last.dueOn;
  return weekdayFrom(addDays(covered, 1), rule.days);
}

export function cleaningSummary(tasks: CleaningTask[], logs: CleaningLog[], today: DayKey, travel: boolean) {
  const items = tasks.filter((t) => !t.deletedAt).map((task) => ({
    task,
    due: nextDue(task, logs),
    doneToday: logs.some((l) => !l.deletedAt && l.taskId === task.id && l.doneOn === today),
  }));
  // المنجز ÷ (المستحق اليوم + المتأخر)
  const done = logs.filter((l) => !l.deletedAt && l.doneOn === today && l.dueOn <= today && items.some((i) => i.task.id === l.taskId)).length;
  const pending = items.filter((i) => !i.doneToday && i.due <= today).length;
  const percent = travel || done + pending === 0 ? null : Math.round((done / (done + pending)) * 100);
  return { items, percent };
}