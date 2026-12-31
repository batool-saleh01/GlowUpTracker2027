"use client";
import { useEffect, useMemo, useState } from "react";
import { getBody } from "@/data/body";
import { getDeen, toggleMode } from "@/data/deen";
import { getFasting, syncQada } from "@/data/fasting";
import { getHabits } from "@/data/habits";
import { getModeData } from "@/data/modes";
import { getQuran } from "@/data/quran";
import { useLive } from "@/data/useLive";
import { addDays } from "@/domain/day/day";
import { droppedOn } from "@/domain/modes/drops";
import { activeModes } from "@/domain/modes/modes";
import { habitsOn } from "@/domain/recurrence/recurrence";
import { deenPercent } from "@/domain/score/deen";
import { useAdhkarPeriod } from "@/shared/stores/useAdhkarPeriod";
import { useToday } from "@/shared/stores/useToday";
import DeenHabits from "./DeenHabits";
import FastingSection from "./FastingSection";
import PrayerCards from "./PrayerCards";
import QuranCard from "./QuranCard";
import { btn, card } from "./ui";

const TARGET = 8;

export default function DeenPage() {
  const today = useToday();
  const period = useAdhkarPeriod();
  const [back, setBack] = useState(0);
  const day = today ? addDays(today, -back) : "";
  const query = useMemo(
    () => async () => day ? {
      ...(await getDeen(day)),
      quran: await getQuran(day),
      fast: await getFasting(day),
      habits: await getHabits(),
      custom: await getModeData(),
      male: (await getBody()).profile?.sex === "male",
    } : null,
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
  const dropped = droppedOn(day, data.custom);
  const religious = habitsOn(day, data.habits).filter((i) => i.habit.createdIn === "deen" || i.habit.category === "deen");
  const percent = deenPercent({
    modes,
    dropped,
    prayersDone: data.prayers.length,
    rakaat: data.rakaat,
    rakaatTarget: TARGET,
    adhkarDone: data.adhkar.filter((a) => a.done).length,
    quranDone: data.quran.today.length > 0,
    ramadanFasted: data.fast.month === 9 ? data.fast.fasted === true : undefined,
    habits: religious.map((i) => ({ id: i.habit.id, done: i.done, counts: i.counts })),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["اليوم", "أمس"].map((name, i) => (
          <button key={name} className={btn} aria-pressed={back === i} onClick={() => setBack(i)}>{name}</button>
        ))}
        {!data.male && (
          <button className={btn} aria-pressed={excuse} onClick={() => void toggleMode(day, today, "excuse")}>وضع العذر الشرعي</button>
        )}
        <button className={btn} aria-pressed={travel} onClick={() => void toggleMode(day, today, "travel")}>وضع السفر</button>
      </div>

      <section className={card}>
        <p className="font-data text-3xl font-bold tabular-nums">{percent === null ? "—" : `${percent}%`}</p>
        <progress className="h-2 w-full accent-primary" max={100} value={percent ?? 0} aria-label="نسبة العبادات" />
      </section>

      <PrayerCards day={day} today={today} data={data} excuse={excuse} travel={travel} target={TARGET}
        rawatibReason={dropped.get("rawatib")} highlight={back === 0 ? period : null} />

      <FastingSection day={day} today={today} fast={data.fast} excuse={excuse} travel={travel} />

      <div className="grid gap-3 md:grid-cols-2">
        {(["recite", "memorize"] as const).map((kind) => (
          <QuranCard key={`${day}:${kind}`} day={day} today={today} kind={kind}
            current={data.quran.today.find((l) => l.kind === kind)} last={data.quran.last[kind]} />
        ))}
      </div>

      <DeenHabits day={day} today={today} items={religious.filter((i) => i.habit.createdIn === "deen")}
        versions={data.habits.versions} dropped={dropped} />
    </div>
  );
}