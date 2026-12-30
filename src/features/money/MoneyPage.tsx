"use client";
import { useState, type FormEvent } from "react";
import { getMoney, setOpening } from "@/data/money";
import { useLive } from "@/data/useLive";
import { formatILS, toMinor, yearSummary } from "@/domain/analytics/money";
import { useToday } from "@/shared/stores/useToday";
import MonthChart from "./MonthChart";
import TransactionTable from "./TransactionTable";

const field = "min-h-11 rounded-xl border border-border bg-card px-3";

export default function MoneyPage() {
  const today = useToday();
  const data = useLive(getMoney, null);
  const [picked, setPicked] = useState(0);
  const [month, setMonth] = useState(0);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"in" | "out">("in");
  const [opening, setOpeningText] = useState("");
  if (!today || !data) return null;

  const year = picked || Number(today.slice(0, 4));
  const s = yearSummary(data.all, year, data.opening ?? 0);
  const years = [...new Set([year, Number(today.slice(0, 4)), ...data.all.map((t) => Number(t.day.slice(0, 4)))])].sort();
  const rows = data.all.filter((t) =>
    Number(t.day.slice(0, 4)) === year &&
    (!month || Number(t.day.slice(5, 7)) === month) &&
    t.party.includes(search.trim()));

  async function saveOpening(e: FormEvent) {
    e.preventDefault();
    const minor = toMinor(opening);
    if (minor !== null) await setOpening(minor);
  }

  return (
    <div className="space-y-4">
      {data.opening === undefined && (
        <form onSubmit={saveOpening} className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-4">
          <span>الرصيد الافتتاحي (مرة واحدة)</span>
          <input className={`${field} font-data`} inputMode="decimal" aria-label="الرصيد الافتتاحي" value={opening} onChange={(e) => setOpeningText(e.target.value)} />
          <button type="submit" className={field}>حفظ</button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-6 text-center">
          <select className={`${field} font-data`} aria-label="السنة" value={year} onChange={(e) => setPicked(Number(e.target.value))}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <p className="text-muted">الرصيد المتبقي</p>
          <p dir="ltr" className="font-data text-4xl font-bold tabular-nums">{formatILS(s.balance)}</p>
          <p className="text-sm text-muted">مرحّل من قبل: <span dir="ltr" className="font-data">{formatILS(s.carried)}</span></p>
          <div className="flex justify-center gap-4">
            {([["الداخل", s.income, "border-primary"], ["الخارج", s.expense, "border-text"]] as const).map(([label, value, color]) => (
              <div key={label} className={`grid size-32 place-content-center rounded-full border-8 ${color}`}>
                <span className="text-sm">{label}</span>
                <span dir="ltr" className="font-data text-sm tabular-nums">{formatILS(value)}</span>
              </div>
            ))}
          </div>
        </section>
        <MonthChart months={s.months} />
      </div>

      <div className="flex flex-wrap gap-2">
        <select className={field} aria-label="فلترة بالشهر" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          <option value={0}>كل الأشهر</option>
          {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>شهر {i + 1}</option>)}
        </select>
        <input className={field} aria-label="بحث" placeholder="بحث بالمصدر أو الجهة" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="flex gap-2 md:hidden">
        {(["in", "out"] as const).map((d) => (
          <button key={d} className={`${field} aria-pressed:bg-primary aria-pressed:text-on-primary`} aria-pressed={tab === d} onClick={() => setTab(d)}>
            {d === "in" ? "المدخولات" : "المخرجات"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {(["in", "out"] as const).map((d) => (
          <div key={d} className={tab === d ? "" : "hidden md:block"}>
            <TransactionTable direction={d} rows={rows.filter((t) => t.direction === d)} today={today} />
          </div>
        ))}
      </div>
    </div>
  );
}