"use client";
import { useState, type FormEvent } from "react";
import { addTransaction, deleteTransaction } from "@/data/money";
import type { DayKey, Transaction } from "@/data/types";
import { formatILS, toMinor } from "@/domain/analytics/money";

type Props = { direction: Transaction["direction"]; rows: Transaction[]; today: DayKey };
const field = "min-h-11 min-w-0 rounded-xl border border-border bg-card px-3";

export default function TransactionTable({ direction, rows, today }: Props) {
  const [amount, setAmount] = useState("");
  const [party, setParty] = useState("");
  const [day, setDay] = useState("");
  const minor = toMinor(amount);
  const ready = minor !== null && minor > 0 && party.trim() !== "";

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    await addTransaction(direction, minor, party.trim(), day || today);
    setAmount(""); setParty("");
  }

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-bold">{direction === "in" ? "المدخولات" : "المخرجات"}</h2>
      <form onSubmit={submit} className="grid grid-cols-2 gap-2">
        <input className={`${field} font-data`} inputMode="decimal" aria-label="المبلغ" placeholder="المبلغ" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <input className={field} aria-label="المصدر أو الجهة" placeholder={direction === "in" ? "المصدر" : "الجهة"} value={party} onChange={(e) => setParty(e.target.value)} />
        <input className={`${field} font-data`} type="date" aria-label="التاريخ" value={day || today} onChange={(e) => setDay(e.target.value)} />
        <button type="submit" disabled={!ready} className="min-h-11 rounded-xl bg-primary px-4 text-on-primary disabled:opacity-40">إضافة</button>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className="text-muted">
            <tr><th className="p-1 text-start">المبلغ</th><th className="p-1 text-start">المصدر/الجهة</th><th className="p-1 text-start">التاريخ</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className="border-t border-border">
                <td dir="ltr" className="p-1 text-end font-data tabular-nums">{formatILS(t.amountMinor)}</td>
                <td className="p-1">{t.party}</td>
                <td className="p-1 font-data tabular-nums"><span dir="ltr">{t.day}</span></td>
                <td>
                  <button className="min-h-11 min-w-11 text-muted" aria-label={`حذف ${t.party}`} onClick={() => void deleteTransaction(t.id)}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}