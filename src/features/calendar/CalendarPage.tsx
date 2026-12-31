"use client";
import { useState } from "react";
import { deleteEvent, getCalendar } from "@/data/calendar";
import { setSetting } from "@/data/settings";
import type { DayKey } from "@/data/types";
import { useLive } from "@/data/useLive";
import { addDays } from "@/domain/day/day";
import { monthName, toHijri } from "@/domain/hijri/hijri";
import { eventsOn, makeParts, occasions, occurrences, toICS } from "@/domain/recurrence/events";
import { useToday } from "@/shared/stores/useToday";
import EventForm from "./EventForm";

const btn = "min-h-11 min-w-11 rounded-xl border border-border px-3";
const gregorian = new Intl.DateTimeFormat("ar-u-ca-gregory-nu-latn", { month: "long", year: "numeric", timeZone: "UTC" });

export default function CalendarPage() {
  const today = useToday();
  const data = useLive(getCalendar, null);
  const [picked, setPicked] = useState("");
  const [editId, setEditId] = useState("");
  if (!today || !data) return null;

  const { lead, view, offsets } = data;
  const selected = picked || today;
  const parts = makeParts(offsets);
  const all = [...occasions, ...data.events];

  const sameMonth = (day: DayKey) => {
    const a = parts(day, lead), b = parts(selected, lead);
    return a.y === b.y && a.m === b.m;
  };
  let first = selected;
  while (sameMonth(addDays(first, -1))) first = addDays(first, -1);
  const month: DayKey[] = [];
  for (let day = first; sameMonth(day); day = addDays(day, 1)) month.push(day);
  const blanks = (new Date(`${first}T00:00:00Z`).getUTCDay() + 1) % 7;

  const h = toHijri(selected, offsets);
  const title = lead === "hijri" ? `${monthName(h)} ${h.year} هـ` : gregorian.format(new Date(`${selected}T00:00:00Z`));
  const upcoming = occurrences(today, 7, all, parts);
  const editing = data.events.find((e) => e.id === editId);

  function download() {
    const text = toICS(occurrences(today!, 366, all, parts), new Date());
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "glow-up-2027.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="space-y-4">
      {upcoming.filter((u) => u.remind).map((u) => (
        <p key={u.event.id + u.day} role="status" className="rounded-xl border-2 border-secondary p-3">
          تذكير: {u.event.title} — <span dir="ltr" className="font-data">{u.day}</span>
        </p>
      ))}

      <div className="flex flex-wrap gap-2">
        <select className={`${btn} bg-card`} aria-label="التقويم القائد" value={lead} onChange={(e) => void setSetting("calendar:lead", e.target.value)}>
          <option value="gregorian">الشبكة ميلادية</option>
          <option value="hijri">الشبكة هجرية</option>
        </select>
        <select className={`${btn} bg-card`} aria-label="العرض" value={view} onChange={(e) => void setSetting("calendar:view", e.target.value)}>
          <option value="both">هجري وميلادي</option>
          <option value="hijri">هجري</option>
          <option value="gregorian">ميلادي</option>
        </select>
        <button className={btn} onClick={download}>تصدير .ics</button>
      </div>

      <section className="rounded-2xl border border-border bg-card p-2">
        <div className="mb-2 flex items-center justify-between">
          <button className={btn} aria-label="الشهر السابق" onClick={() => setPicked(addDays(first, -1))}>‹</button>
          <h1 className="font-bold">{title}</h1>
          <button className={btn} aria-label="الشهر التالي" onClick={() => setPicked(addDays(month[month.length - 1], 1))}>›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {["سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"].map((d) => <span key={d} className="text-xs text-muted">{d}</span>)}
          {Array.from({ length: blanks }, (_, i) => <span key={i} />)}
          {month.map((day) => (
            <button key={day} aria-pressed={day === selected} aria-label={day} onClick={() => setPicked(day)}
              className={`min-h-14 rounded-lg border font-data tabular-nums aria-pressed:bg-primary aria-pressed:text-on-primary ${day === today ? "border-secondary" : "border-border"}`}>
              {view !== "both" ? <span className="block">{parts(day, view).d}</span> : (
                <>
                  <span className="block">{parts(day, lead).d}</span>
                  <span className="block text-xs opacity-70">{parts(day, lead === "hijri" ? "gregorian" : "hijri").d}</span>
                </>
              )}
              <span className="flex justify-center gap-0.5">
                {eventsOn(day, all, parts).slice(0, 3).map((e) => <span key={e.id} className="size-1.5 rounded-full" style={{ background: e.color }} />)}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-bold">أحداث <span dir="ltr" className="font-data">{selected}</span></h2>
        {eventsOn(selected, all, parts).map((e) => (
          <div key={e.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
            <span className="size-3 rounded-full" style={{ background: e.color }} />
            <span className="flex-1">{e.title}{e.time ? ` · ${e.time}` : ""}{e.place ? ` · ${e.place}` : ""}
              {e.note && <span className="block text-sm text-muted">{e.note}</span>}
            </span>
            {!e.id.startsWith("occasion:") && (
              <>
                <button className={btn} onClick={() => setEditId(e.id)}>تعديل</button>
                <button className={btn} onClick={() => void deleteEvent(e.id)}>حذف</button>
              </>
            )}
          </div>
        ))}
      </section>

      <EventForm key={editing?.id ?? selected} day={selected} parts={parts} editing={editing} onDone={() => setEditId("")} />

      <section className="space-y-1">
        <h2 className="font-bold">المرتقبة (أسبوع)</h2>
        {upcoming.length === 0 && <p className="text-muted">لا شيء خلال أسبوع.</p>}
        {upcoming.map((u) => (
          <p key={u.event.id + u.day}>{u.event.title} — <span dir="ltr" className="font-data">{u.day}</span></p>
        ))}
      </section>
    </div>
  );
}