import type { Transaction } from "@/data/types";

export function toMinor(text: string): number | null {
  const m = text.trim().replace(",", ".").match(/^(-)?(\d+)(?:\.(\d{1,2}))?$/);
  if (!m) return null;
  const value = Number(m[2]) * 100 + Number((m[3] ?? "").padEnd(2, "0"));
  return m[1] ? -value : value;
}

export const formatILS = (minor: number) =>
  `${(minor / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₪`;

export function yearSummary(all: Transaction[], year: number, opening: number) {
  const months = Array.from({ length: 12 }, () => ({ in: 0, out: 0 }));
  let carried = opening;
  for (const t of all) {
    if (t.deletedAt) continue;
    const y = Number(t.day.slice(0, 4));
    if (y < year) carried += t.direction === "in" ? t.amountMinor : -t.amountMinor;
    if (y === year) months[Number(t.day.slice(5, 7)) - 1][t.direction] += t.amountMinor;
  }
  const income = months.reduce((s, m) => s + m.in, 0);
  const expense = months.reduce((s, m) => s + m.out, 0);
  return { months, income, expense, carried, balance: carried + income - expense };
}