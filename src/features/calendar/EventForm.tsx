"use client";
import { useState, type FormEvent } from "react";
import { saveEvent } from "@/data/calendar";
import type { CalendarEvent, DayKey } from "@/data/types";
import type { PartsOf } from "@/domain/recurrence/events";

const field = "min-h-11 min-w-0 rounded-xl border border-border bg-card px-3";
type Props = { day: DayKey; parts: PartsOf; editing?: CalendarEvent; onDone: () => void };

export default function EventForm({ day, parts, editing, onDone }: Props) {
  const [title, setTitle] = useState(editing?.title ?? "");
  const [type, setType] = useState<CalendarEvent["type"]>(editing?.type ?? "event");
  const [calendar, setCalendar] = useState(editing?.calendar ?? "gregorian");
  const [repeat, setRepeat] = useState<CalendarEvent["repeat"]>(editing?.repeat ?? "none");
  const [date, setDate] = useState(editing ? "" : day);
  const [time, setTime] = useState(editing?.time ?? "");
  const [length, setLength] = useState(String(editing?.lengthDays ?? 1));
  const [remind, setRemind] = useState(String(editing?.remindDaysBefore ?? 2));
  const [place, setPlace] = useState(editing?.place ?? "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [color, setColor] = useState(editing?.color ?? "#4A6B5D");

  const days = Number(length);
  const before = Number(remind);
  // دون تاريخ جديد لا يمكن تغيير التقويم
  const keepable = editing && calendar === editing.calendar && !(repeat === "weekly" && calendar === "hijri");
  const ready = title.trim() && (date || keepable) && Number.isInteger(days) && days > 0 && Number.isInteger(before) && before >= 0;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    // الأسبوعي لا يختلف بين التقويمين
    const basis = repeat === "weekly" && date ? "gregorian" : calendar;
    let stored = editing?.date ?? date;
    if (date) {
      const p = parts(date, "hijri");
      stored = basis === "hijri" ? `${p.y}-${p.m}-${p.d}` : date;
    }
    await saveEvent({
      title: title.trim(), type, calendar: basis, repeat, date: stored, time: time || undefined,
      lengthDays: days, remindDaysBefore: before, place: place.trim() || undefined, note: note.trim() || undefined, color,
    }, editing);
    onDone();
    setTitle("");
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-4">
      <input className={`${field} col-span-2`} aria-label="العنوان" placeholder="عنوان الحدث" value={title} onChange={(e) => setTitle(e.target.value)} />
      <select className={field} aria-label="النوع" value={type} onChange={(e) => setType(e.target.value as CalendarEvent["type"])}>
        <option value="event">حدث</option>
        <option value="appointment">موعد</option>
        <option value="religious">مناسبة دينية</option>
      </select>
      <input className={field} type="color" aria-label="اللون" value={color} onChange={(e) => setColor(e.target.value)} />
      <input className={field} type="date" aria-label="التاريخ" value={date} onChange={(e) => setDate(e.target.value)} />
      <input className={field} type="time" aria-label="الوقت" value={time} onChange={(e) => setTime(e.target.value)} />
      <select className={field} aria-label="التكرار" value={repeat} onChange={(e) => setRepeat(e.target.value as CalendarEvent["repeat"])}>
        <option value="none">دون تكرار</option>
        <option value="weekly">أسبوعي</option>
        <option value="monthly">شهري</option>
        <option value="yearly">سنوي</option>
      </select>
      <select className={field} aria-label="حسب التقويم" value={calendar} onChange={(e) => setCalendar(e.target.value as CalendarEvent["calendar"])}>
        <option value="gregorian">حسب الميلادي</option>
        <option value="hijri">حسب الهجري</option>
      </select>
      <label className="flex items-center gap-2">المدة (أيام)
        <input className={`${field} w-16 font-data`} inputMode="numeric" value={length} onChange={(e) => setLength(e.target.value)} />
      </label>
      <label className="flex items-center gap-2">تذكير قبل
        <input className={`${field} w-16 font-data`} inputMode="numeric" value={remind} onChange={(e) => setRemind(e.target.value)} />
      </label>
      <input className={field} aria-label="المكان" placeholder="المكان" value={place} onChange={(e) => setPlace(e.target.value)} />
      <input className={field} aria-label="ملاحظة" placeholder="ملاحظة" value={note} onChange={(e) => setNote(e.target.value)} />
      <button type="submit" disabled={!ready} className="min-h-11 rounded-xl bg-primary text-on-primary disabled:opacity-40">حفظ</button>
      {editing && <button type="button" className="min-h-11" onClick={onDone}>إلغاء</button>}
    </form>
  );
}