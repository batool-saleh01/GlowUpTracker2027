"use client";
import { useState } from "react";
import { getMonthlyData } from "@/data/monthly";
import { useLive } from "@/data/useLive";
import { average, monthsBack, summarizeMonth } from "@/domain/analytics/monthly";
import { formatILS } from "@/domain/analytics/money";
import { monthName, toHijri, type Offsets } from "@/domain/hijri/hijri";
import { useToday } from "@/shared/stores/useToday";

type Summary = ReturnType<typeof summarizeMonth>;
const card = "space-y-3 rounded-2xl border border-border bg-card p-4";
const btn = "min-h-11 rounded-xl border border-border px-4 aria-pressed:bg-primary aria-pressed:text-on-primary";
const percent = (v: number | null) => (v === null ? "—" : `${v}%`);

const rows: [string, (s: Summary) => string][] = [
  ["العبادات", (s) => percent(s.deen)], ["العادات", (s) => percent(s.habits)],
  ["الشعور (من 5)", (s) => String(s.mood ?? "—")], ["صفحات القرآن", (s) => String(s.pages)], ["آيات", (s) => String(s.ayahs)],
  ["أيام الصيام", (s) => String(s.fasts)], ["الداخل", (s) => formatILS(s.income)], ["الخارج", (s) => formatILS(s.expense)],
  ["تنظيف منجز", (s) => String(s.cleaningDone)], ["منه متأخر", (s) => String(s.cleaningLate)],
  ["تحديثات الأهداف", (s) => String(s.goalUpdates)], ["الوزن (كغ)", (s) => String(s.weight ?? "—")],
  ["عناصر القوائم المنجزة", (s) => String(s.listDone)], ["أحداث التقويم", (s) => String(s.events)],
];

function label(first: string, calendar: "hijri" | "gregorian", offsets: Offsets) {
  if (calendar === "gregorian") return first.slice(0, 7);
  const h = toHijri(first, offsets);
  return `${monthName(h)} ${h.year}`;
}

export default function MonthlyReview() {
  const today = useToday();
  const data = useLive(getMonthlyData, null);
  const [calendar, setCalendar] = useState<"hijri" | "gregorian">("gregorian");
  const [picked, setPicked] = useState<number[]>([0]);
  const [comparing, setComparing] = useState(false);
  if (!today || !data) return null;

  const months = monthsBack(today, calendar, 12, data.habits.offsets);
  // من الأقدم إلى الأحدث
  const chosen = [...picked].sort((a, b) => b - a).map((i) => ({
    name: label(months[i].days[0], calendar, data.habits.offsets),
    s: summarizeMonth(months[i].days, data, today),
  }));
  const usedMonths = chosen.filter((c) => c.s.used);

  const verdict = (key: "deen" | "habits") => {
    const values = usedMonths.flatMap((c) => (c.s[key] === null ? [] : [c.s[key] as number]));
    if (values.length < 2) return "لا تكفي البيانات";
    const diff = values[values.length - 1] - values[0];
    return diff >= 5 ? `تحسّن ${diff} نقطة` : diff <= -5 ? `تراجع ${-diff} نقطة` : "ثابت تقريبًا";
  };

  const rated = Object.entries(chosen[chosen.length - 1]?.s.items ?? {}).map(([name, i]) => ({ name, rate: i.done / i.total }));
  const strong = rated.filter((r) => r.rate >= 0.8).sort((a, b) => b.rate - a.rate).slice(0, 3);
  const weak = rated.filter((r) => r.rate < 0.5).sort((a, b) => a.rate - b.rate).slice(0, 3);
  const list = (items: typeof rated) => items.map((r) => `${r.name} (${Math.round(r.rate * 100)}%)`).join("، ") || "—";

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">التحليل الشهري</h1>
      <div className="flex flex-wrap gap-2">
        {(["gregorian", "hijri"] as const).map((c) => (
          <button key={c} className={btn} aria-pressed={calendar === c} onClick={() => { setCalendar(c); setPicked([0]); }}>
            {c === "hijri" ? "هجري" : "ميلادي"}
          </button>
        ))}
        <button className={btn} aria-pressed={comparing} onClick={() => { setComparing(!comparing); setPicked([0]); }}>مقارنة</button>
      </div>

      <div className="flex flex-wrap gap-2">
        {months.map((m, i) => (
          <button key={m.key} className={btn} aria-pressed={picked.includes(i)}
            onClick={() => setPicked(!comparing ? [i] : picked.includes(i) ? (picked.length > 1 ? picked.filter((x) => x !== i) : picked) : [...picked, i])}>
            {label(m.days[0], calendar, data.habits.offsets)}
          </button>
        ))}
      </div>

      {chosen.length <= 3 && (
        <div className={card}>
          {(["deen", "habits"] as const).map((key) => chosen.map((c) => (
            <div key={key + c.name} className="flex items-center gap-2 text-sm">
              <span className="w-40">{key === "deen" ? "العبادات" : "العادات"} · {c.name}</span>
              <progress className="h-2 flex-1 accent-primary" max={100} value={c.s[key] ?? 0} />
              <span className="w-10 font-data">{percent(c.s[key])}</span>
            </div>
          )))}
        </div>
      )}

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th />
              {chosen.map((c) => (
                <th key={c.name} className="p-2 text-start">{c.name}{!c.s.used && <span className="block text-muted">لم يتم الاستخدام</span>}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, value]) => (
              <tr key={name} className="border-t border-border">
                <th className="p-2 text-start font-normal">{name}</th>
                {chosen.map((c) => <td key={c.name} className="p-2 font-data tabular-nums">{value(c.s)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {chosen.length > 1 && (
        <div className={card}>
          <p>متوسط العبادات: {percent(average(usedMonths.map((c) => c.s.deen)))}، والاتجاه: {verdict("deen")}.</p>
          <p>متوسط العادات: {percent(average(usedMonths.map((c) => c.s.habits)))}، والاتجاه: {verdict("habits")}.</p>
        </div>
      )}

      <div className={card}>
        <h2 className="font-bold">{chosen[chosen.length - 1]?.name}</h2>
        <p>مواطن الالتزام: {list(strong)}</p>
        <p>ما يحتاج عناية: {list(weak)}</p>
      </div>
    </section>
  );
}