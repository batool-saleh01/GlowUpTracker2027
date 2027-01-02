"use client";
import { useMemo, useSyncExternalStore } from "react";
import { getEngagement, getProgress } from "@/data/engagement";
import { getDayEndHour } from "@/data/settings";
import { useLive } from "@/data/useLive";
import { diffDays } from "@/domain/day/day";
import { phraseDay } from "@/domain/engagement/night";
import { phrasesFor } from "@/domain/engagement/phrases";
import { toHijri } from "@/domain/hijri/hijri";
import { useToday } from "@/shared/stores/useToday";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

export default function PhraseBanner() {
  const today = useToday();
  const hour = useSyncExternalStore(subscribe, () => new Date().getHours(), () => 12);
  const dayEndHour = useLive(getDayEndHour, 4);
  const query = useMemo(
    () => async () => (today ? { ...(await getEngagement()), ...(await getProgress(today)) } : null),
    [today],
  );
  const data = useLive(query, null);
  if (!today || !data?.phrasesOn) return null;

  const h = toHijri(today, data.offsets);
  const month = Number(h.key.split("-")[1]);
  const lines = phrasesFor(
    { month, day: phraseDay(month, h.day, hour, dayEndHour), progress: data.progress, dayIndex: diffDays(today, "1970-01-01") },
    data.custom,
  );
  return (
    <aside className="mb-4 rounded-2xl border border-border bg-card p-4">
      {lines.map((line) => <p key={line}>{line}</p>)}
    </aside>
  );
}