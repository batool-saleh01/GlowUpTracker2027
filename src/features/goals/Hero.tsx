"use client";
import { setSetting } from "@/data/settings";
import { YEAR } from "@/data/goals";
import type { DayKey } from "@/data/types";
import { yearCounter } from "@/domain/score/goal";

export default function Hero({ today, motto }: { today: DayKey; motto: string }) {
  const c = yearCounter(today, YEAR);
  const text =
    c.phase === "before" ? `باقي ${c.remaining} يوم على البداية`
    : c.phase === "during" ? `مضى ${c.elapsed} يوم، وبقي ${c.remaining}`
    : `انتهت قبل ${c.elapsed} يوم`;

  return (
    <section className="space-y-3 rounded-3xl bg-primary p-6 text-on-primary">
      <h1 className="font-data text-6xl font-bold tabular-nums">{YEAR}</h1>
      <p className="font-data tabular-nums">{text}</p>
      <label className="block space-y-1">
        <span>سطر واحد لهذه السنة</span>
        <input key={motto} defaultValue={motto}
          className="min-h-11 w-full rounded-xl border border-on-primary/40 bg-transparent px-3"
          onBlur={(e) => void setSetting(`motto:${YEAR}`, e.target.value.trim())}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
      </label>
    </section>
  );
}