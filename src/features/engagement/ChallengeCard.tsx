"use client";
import { getEngagement } from "@/data/engagement";
import { setSetting } from "@/data/settings";
import { useLive } from "@/data/useLive";
import { challengeDay, challenges, toggleDay } from "@/domain/engagement/challenges";
import { useToday } from "@/shared/stores/useToday";

const btn = "min-h-11 rounded-xl border border-border px-4 aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function ChallengeCard() {
  const today = useToday();
  const data = useLive(getEngagement, null);
  if (!today || !data?.challengesOn) return null;
  const c = data.challenge;
  const day = c ? challengeDay(c, today) : 0;

  return (
    <section className="mt-4 space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="font-bold">تحدي 7 أيام</h2>
      {c && (
        <>
          <p>{c.name}: <span className="font-data">{c.done.length} / 7</span></p>
          {day <= 7 ? (
            <button className={btn} aria-pressed={c.done.includes(today)}
              onClick={() => void setSetting("challenge", toggleDay(c, today))}>أنجزته اليوم</button>
          ) : <p className="text-muted">انتهى التحدي.</p>}
          <button className="min-h-11 px-3 text-muted" onClick={() => void setSetting("challenge", null)}>إنهاء</button>
        </>
      )}
      {!c && (
        <div className="flex flex-wrap gap-2">
          {challenges.map((name) => (
            <button key={name} className={btn} onClick={() => void setSetting("challenge", { name, start: today, done: [] })}>{name}</button>
          ))}
        </div>
      )}
    </section>
  );
}