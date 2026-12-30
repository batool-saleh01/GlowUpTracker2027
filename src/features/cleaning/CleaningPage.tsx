"use client";
import { useState, type FormEvent } from "react";
import { addTask, deleteTask, getCleaning, markDone, undoDone } from "@/data/cleaning";
import type { CleanRule } from "@/data/types";
import { useLive } from "@/data/useLive";
import { activeModes } from "@/domain/modes/modes";
import { cleaningSummary } from "@/domain/recurrence/cleaning";
import { useToday } from "@/shared/stores/useToday";

const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const field = "min-h-11 rounded-xl border border-border bg-card px-3";

export default function CleaningPage() {
  const today = useToday();
  const data = useLive(getCleaning, null);
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [kind, setKind] = useState<CleanRule["kind"]>("interval");
  const [every, setEvery] = useState("1");
  const [unit, setUnit] = useState<"day" | "week" | "month">("week");
  const [picked, setPicked] = useState<number[]>([]);
  const [first, setFirst] = useState("");
  if (!today || !data) return null;

  const travel = activeModes(data.periods, today).has("travel");
  const { items, percent } = cleaningSummary(data.tasks, data.logs, today, travel);
  const rooms = [...new Set(items.map((i) => i.task.room))];
  const n = Number(every);
  const ready = name.trim() && room.trim() && (kind === "interval" ? Number.isInteger(n) && n > 0 : picked.length > 0);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready || !today) return;
    const rule: CleanRule = kind === "interval" ? { kind, every: n, unit } : { kind, days: picked };
    await addTask(name.trim(), room.trim(), rule, first || today);
    setName("");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">مهام التنظيف</h1>
      <p className="font-data text-3xl font-bold tabular-nums">{percent === null ? "—" : `${percent}%`}</p>
      {travel && <p className="text-muted">ساقطة: وضع السفر</p>}

      <form onSubmit={submit} className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-4">
        <input className={field} aria-label="المهمة" placeholder="المهمة" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={field} aria-label="الغرفة" placeholder="الغرفة" list="rooms" value={room} onChange={(e) => setRoom(e.target.value)} />
        <datalist id="rooms">{rooms.map((r) => <option key={r} value={r} />)}</datalist>
        <select className={field} aria-label="نوع الدورية" value={kind} onChange={(e) => setKind(e.target.value as CleanRule["kind"])}>
          <option value="interval">كل مدة</option>
          <option value="weekdays">أيام محددة</option>
        </select>
        {kind === "interval" ? (
          <>
            <input className={`${field} w-20 font-data`} inputMode="numeric" aria-label="كل" value={every} onChange={(e) => setEvery(e.target.value)} />
            <select className={field} aria-label="الوحدة" value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}>
              <option value="day">أيام</option>
              <option value="week">أسابيع</option>
              <option value="month">أشهر</option>
            </select>
          </>
        ) : days.map((label, i) => (
          <label key={label} className="flex min-h-11 items-center gap-1">
            <input type="checkbox" checked={picked.includes(i)}
              onChange={() => setPicked(picked.includes(i) ? picked.filter((d) => d !== i) : [...picked, i])} />
            {label}
          </label>
        ))}
        <input className={`${field} font-data`} type="date" aria-label="أول موعد" value={first || today} onChange={(e) => setFirst(e.target.value)} />
        <button type="submit" disabled={!ready} className="min-h-11 rounded-xl bg-primary px-4 text-on-primary disabled:opacity-40">إضافة</button>
      </form>

      {rooms.map((r) => (
        <section key={r} className={`space-y-2 rounded-2xl border border-border bg-card p-4 ${travel ? "opacity-50" : ""}`}>
          <h2 className="font-bold">{r}</h2>
          {items.filter((i) => i.task.room === r).map(({ task, due, doneToday }) => (
            <div key={task.id} className="flex flex-wrap items-center gap-2">
              <label className="flex min-h-11 flex-1 items-center gap-2">
                <input type="checkbox" className="size-5" checked={doneToday} disabled={travel}
                  onChange={() => void (doneToday ? undoDone(task.id, today) : markDone(task.id, due, today))} />
                <span className={doneToday ? "line-through" : ""}>{task.name}</span>
              </label>
              <span className="text-sm text-muted">
                {!doneToday && due < today ? "متأخرة منذ " : "القادم "}<span dir="ltr" className="font-data">{due}</span>
              </span>
              <button className="min-h-11 px-2 text-sm text-muted" onClick={() => void deleteTask(task.id)}>حذف</button>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}