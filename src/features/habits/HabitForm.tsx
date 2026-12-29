"use client";
import { useState, type FormEvent } from "react";
import { updateHabit } from "@/data/habitEdit";
import { addHabit } from "@/data/habits";
import type { Category, DayKey, Habit, Schedule } from "@/data/types";

export const categories: Record<Category, string> = {
  work: "العمل", health: "الصحة", deen: "الدين", money: "المال", growth: "النمو العقلي", social: "اجتماعي/الناس",
};
const kinds = { daily: "يومية", weeklyOnce: "مرة أسبوعيًا", weekdays: "أيام محددة", date: "تاريخ محدد", duration: "مدة معينة" };
const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const field = "min-h-11 rounded-xl border border-border bg-card px-3 disabled:opacity-60";

type Props = {
  today: DayKey;
  createdIn: Habit["createdIn"];
  editing?: { habit: Habit; schedule: Schedule };
  onDone?: () => void;
};

export default function HabitForm({ today, createdIn, editing, onDone }: Props) {
  const s0 = editing?.schedule;
  const [name, setName] = useState(editing?.habit.name ?? "");
  const [category, setCategory] = useState<Category | "">(editing?.habit.category ?? (createdIn === "deen" ? "deen" : ""));
  const [kind, setKind] = useState<Schedule["kind"]>(s0?.kind ?? "daily");
  const [picked, setPicked] = useState<number[]>(s0?.kind === "weekdays" ? s0.days : []);
  const [calendar, setCalendar] = useState(s0?.kind === "date" ? s0.calendar : "gregorian");
  const [date, setDate] = useState(s0?.kind === "date" ? s0.date : "");
  const [length, setLength] = useState(s0?.kind === "duration" ? String(s0.length) : "1");
  const [unit, setUnit] = useState(s0?.kind === "duration" ? s0.unit : "week");

  function schedule(): Schedule | null {
    if (kind === "daily" || kind === "weeklyOnce") return { kind };
    if (kind === "weekdays") return picked.length ? { kind, days: picked } : null;
    if (kind === "date") {
      if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(date)) return null;
      return { kind, calendar, date: calendar === "hijri" ? date.split("-").map(Number).join("-") : date };
    }
    const n = Number(length);
    const from = s0?.kind === "duration" ? s0.from : today;
    return Number.isInteger(n) && n > 0 ? { kind, from, length: n, unit } : null;
  }

  const ready = name.trim() !== "" && category !== "" && schedule() !== null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const s = schedule();
    if (!ready || !s || !category) return;
    if (editing) await updateHabit(editing.habit.id, name.trim(), s, today);
    else await addHabit(name.trim(), category, s, today, createdIn);
    setName(""); setDate(""); setPicked([]);
    onDone?.();
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-4">
      <input className={`${field} flex-1`} aria-label="اسم العادة" placeholder="عادة جديدة" value={name} onChange={(e) => setName(e.target.value)} />
      {createdIn === "habits" && (
        <select className={field} aria-label="الفئة" disabled={!!editing} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          <option value="" disabled>الفئة</option>
          {Object.entries(categories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      )}
      <select className={field} aria-label="التكرار" value={kind} onChange={(e) => { setKind(e.target.value as Schedule["kind"]); setDate(""); }}>
        {Object.entries(kinds).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>

      {kind === "weekdays" && days.map((label, i) => (
        <label key={label} className="flex min-h-11 items-center gap-1">
          <input type="checkbox" checked={picked.includes(i)}
            onChange={() => setPicked(picked.includes(i) ? picked.filter((d) => d !== i) : [...picked, i])} />
          {label}
        </label>
      ))}
      {kind === "date" && (
        <>
          <select className={field} aria-label="التقويم" value={calendar} onChange={(e) => { setCalendar(e.target.value as "hijri" | "gregorian"); setDate(""); }}>
            <option value="gregorian">ميلادي</option>
            <option value="hijri">هجري</option>
          </select>
          <input className={`${field} font-data`} dir="ltr" aria-label="التاريخ" type={calendar === "gregorian" ? "date" : "text"}
            placeholder="1448-9-15" value={date} onChange={(e) => setDate(e.target.value)} />
        </>
      )}
      {kind === "duration" && (
        <>
          <input className={`${field} w-20 font-data`} inputMode="numeric" aria-label="المدة" value={length} onChange={(e) => setLength(e.target.value)} />
          <select className={field} aria-label="وحدة المدة" value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}>
            <option value="day">أيام</option>
            <option value="week">أسابيع</option>
            <option value="month">أشهر</option>
          </select>
        </>
      )}
      <button type="submit" disabled={!ready} className="min-h-11 rounded-xl bg-primary px-4 text-on-primary disabled:opacity-40">
        {editing ? "حفظ" : "إضافة"}
      </button>
      {editing && <button type="button" className="min-h-11 px-3 text-muted" onClick={onDone}>إلغاء</button>}
    </form>
  );
}