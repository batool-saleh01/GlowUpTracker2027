"use client";
import { useMemo } from "react";
import { getEngagement, getProgress } from "@/data/engagement";
import { useLive } from "@/data/useLive";
import { diffDays } from "@/domain/day/day";
import { phrasesFor } from "@/domain/engagement/phrases";
import { toHijri } from "@/domain/hijri/hijri";
import { useToday } from "@/shared/stores/useToday";

export default function PhraseBanner() {
  const today = useToday();
  const query = useMemo(
    () => async () => (today ? { ...(await getEngagement()), ...(await getProgress(today)) } : null),
    [today],
  );
  const data = useLive(query, null);
  if (!today || !data?.phrasesOn) return null;

  const h = toHijri(today, data.offsets);
  const lines = phrasesFor(
    { month: Number(h.key.split("-")[1]), day: h.day, progress: data.progress, dayIndex: diffDays(today, "1970-01-01") },
    data.custom,
  );
  return (
    <aside className="mb-4 rounded-2xl border border-border bg-card p-4">
      {lines.map((line) => <p key={line}>{line}</p>)}
    </aside>
  );
}