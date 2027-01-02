"use client";
import Link from "next/link";
import { getReminder } from "@/data/prefs";
import { useLive } from "@/data/useLive";
import { shouldRemind } from "@/domain/backup/reminder";
import { useToday } from "@/shared/stores/useToday";

export default function BackupReminder() {
  const today = useToday();
  const data = useLive(getReminder, null);
  if (!today || !data || !shouldRemind(data.enabled, data.last, today)) return null;
  return (
    <p role="status" className="mb-4 rounded-xl border-2 border-secondary p-3">
      مضى أسبوع دون نسخة احتياطية. <Link href="/settings" className="underline">صدّري نسخة</Link>
    </p>
  );
}