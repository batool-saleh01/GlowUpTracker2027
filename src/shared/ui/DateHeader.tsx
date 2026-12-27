"use client";
import { getHijriOffsets } from "@/data/settings";
import { useLive } from "@/data/useLive";
import { monthName, toHijri, type Offsets } from "@/domain/hijri/hijri";
import { useToday } from "@/shared/stores/useToday";

const none: Offsets = {};
const gregorian = new Intl.DateTimeFormat("ar-u-ca-gregory-nu-latn", {
  timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric",
});

export default function DateHeader() {
  const today = useToday();
  const offsets = useLive(getHijriOffsets, none);
  if (!today) return null;
  const h = toHijri(today, offsets);

  return (
    <p className="mb-4 flex flex-wrap gap-x-3 font-data text-sm tabular-nums text-muted">
      <span>{h.day} {monthName(h)} {h.year} هـ</span>
      <span>{gregorian.format(new Date(`${today}T00:00:00Z`))}</span>
    </p>
  );
}