"use client";
import { useEffect, useMemo, useState } from "react";
import { getDeen, setAdhkar, setPrayer, setRawatib, toggleMode } from "@/data/deen";
import { getFasting, syncQada } from "@/data/fasting";
import { getQuran } from "@/data/quran";
import { useLive } from "@/data/useLive";
import type { Prayer } from "@/data/types";
import { addDays } from "@/domain/day/day";
import { activeModes, requirementFor } from "@/domain/modes/modes";
import { score } from "@/domain/score/score";
import { useAdhkarPeriod } from "@/shared/stores/useAdhkarPeriod";
import { useToday } from "@/shared/stores/useToday";
import FastingSection from "./FastingSection";
import QuranCard from "./QuranCard";

const prayers: [Prayer, string][] = [["fajr", "الفجر"], ["dhuhr", "الظهر"], ["asr", "العصر"], ["maghrib", "المغرب"], ["isha", "العشاء"]];
const TARGET = 8;
const card = "rounded-2xl border border-border bg-card p-4";
const btn = "min-h-11 min-w-11 rounded-xl border border-border px-4 transition duration-150 active:scale-[0.98] disabled:opacity-40 aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function DeenPage() {
  const today = useToday();
  const period = useAdhkarPeriod();
  const [back, setBack] = useState(0);
  const day = today ? addDays(today, -back) : "";
  const query = useMemo(
    () => async () => (day ? { ...(await getDeen(day)), quran: await getQuran(day), fast: await getFasting(day) } : null),
    [day],
  );
  const data = useLive(query, null);

  useEffect(() => {
    if (today) void syncQada(today);
  }, [today, data]);

  if (!today || !data || data.day !== day) return null;

  const modes = activeModes(data.periods, day);
  const excuse = modes.has("excuse");
  const travel = modes.has("travel");
  const fard = requirementFor("fard", modes);
  const rawatib = requirementFor("rawatib", modes);
  const percent = score([
    ...prayers.map(([id]) => ({ done: data.prayers.some((p) => p.prayer === id) ? 1 : 0, target: 1, requirement: fard })),
    { done: data.rakaat, target: TARGET, requirement: rawatib },
    ...(["morning", "evening"] as const).map((p) => ({
      done: data.adhkar.some((a) => a.period === p && a.done) ? 1 : 0, target: 1, requirement: "required" as const,
    })),
    { done: data.quran.today.length ? 1 : 0, target: 1, requirement: "required" as const },
    ...(data.fast.month === 9
      ? [{ done: data.fast.fasted ? 1 : 0, target: 1, requirement: excuse ? ("exempt" as const) : travel ? ("optional" as const) : ("required" as const) }]
      : []),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["اليوم", "أمس"].map((name, i) => (
          <button key={name} className={btn} aria-pressed={back === i} onClick={() => setBack(i)}>{name}</button>
        ))}
        <button className={btn} aria-pressed={excuse} onClick={() => void toggleMode(day, today, "excuse")}>وضع العذر الشرعي</button>
        <button className={btn} aria-pressed={travel} onClick={() => void toggleMode(day, today, "travel")}>وضع السفر</button>
      </div>

      <section className={card}>
        <p className="font-data text-3xl font-bold tabular-nums">{percent === null ? "—" : `${percent}%`}</p>
        <progress className="h-2 w-full accent-primary" max={100} value={percent ?? 0} aria-label="نسبة العبادات" />
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {prayers.map(([id, name]) => {
          const status = data.prayers.find((p) => p.prayer === id)?.status;
          return (
            <section key={id} className={`${card} ${fard === "exempt" ? "opacity-50" : ""}`}>
              <h2 className="mb-2 font-bold">{name}</h2>
              {fard === "exempt" ? <p className="text-muted">معفاة: عذر شرعي</p> : (
                <div className="flex flex-wrap gap-2">
                  {([["onTime", "أداء"], ["qada", "قضاء"]] as const).map(([value, label]) => (
                    <button key={value} className={btn} aria-pressed={status === value}
                      onClick={() => void setPrayer(day, today, id, status === value ? null : value)}>{label}</button>
                  ))}
                  {travel && <span className="self-center text-sm text-muted">سفر: قصر وجمع</span>}
                </div>
              )}
            </section>
          );
        })}

        <section className={`${card} ${rawatib === "exempt" ? "opacity-50" : ""}`}>
          <h2 className="mb-2 font-bold">الرواتب</h2>
          <div className="flex items-center gap-3">
            <button className={btn} aria-label="إنقاص ركعتين" disabled={rawatib === "exempt" || data.rakaat <= 0}
              onClick={() => void setRawatib(day, today, data.rakaat - 2)}>-</button>
            <span dir="ltr" className="font-data tabular-nums">{data.rakaat} / {TARGET}</span>
            <button className={btn} aria-label="زيادة ركعتين" disabled={rawatib === "exempt" || data.rakaat >= TARGET}
              onClick={() => void setRawatib(day, today, data.rakaat + 2)}>+</button>
          </div>
          {rawatib !== "required" && <p className="mt-2 text-sm text-muted">{rawatib === "exempt" ? "معفاة: عذر شرعي" : "اختيارية في السفر"}</p>}
        </section>

        <section className={card}>
          <h2 className="mb-2 font-bold">الأذكار</h2>
          <div className="flex gap-2">
            {([["morning", "الصباح"], ["evening", "المساء"]] as const).map(([p, label]) => {
              const done = data.adhkar.some((a) => a.period === p && a.done);
              return (
                <button key={p} className={`${btn} ${back === 0 && period === p ? "ring-2 ring-secondary" : ""}`}
                  aria-pressed={done} onClick={() => void setAdhkar(day, today, p, !done)}>{label}</button>
              );
            })}
          </div>
        </section>
      </div>

      <FastingSection day={day} today={today} fast={data.fast} excuse={excuse} travel={travel} />

      <div className="grid gap-3 md:grid-cols-2">
        {(["recite", "memorize"] as const).map((kind) => (
          <QuranCard key={`${day}:${kind}`} day={day} today={today} kind={kind}
            current={data.quran.today.find((l) => l.kind === kind)} last={data.quran.last[kind]} />
        ))}
      </div>
    </div>
  );
}