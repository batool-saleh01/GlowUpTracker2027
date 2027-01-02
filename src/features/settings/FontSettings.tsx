"use client";
import { getFont } from "@/data/prefs";
import { setSetting } from "@/data/settings";
import { useLive } from "@/data/useLive";

const btn = "min-h-11 rounded-xl border border-border px-4 aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function FontSettings() {
  const font = useLive(getFont, "plex");
  return (
    <section className="flex max-w-xl flex-wrap gap-2 rounded-2xl border border-border bg-card p-6">
      <h2 className="w-full font-bold">الخط</h2>
      {([["plex", "IBM Plex"], ["tajawal", "Tajawal"]] as const).map(([id, label]) => (
        <button key={id} className={btn} aria-pressed={font === id} onClick={() => void setSetting("font", id)}>{label}</button>
      ))}
    </section>
  );
}