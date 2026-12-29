"use client";
import { useState, type FormEvent } from "react";
import { getHabits } from "@/data/habits";
import { createMode, getModeData, toggleCustomMode, toggleModeDrop } from "@/data/modes";
import type { Droppable } from "@/data/types";
import { useLive } from "@/data/useLive";
import { covers } from "@/domain/modes/modes";
import { useToday } from "@/shared/stores/useToday";

const load = async () => ({ ...(await getModeData()), habits: (await getHabits()).habits });
const btn = "min-h-11 rounded-xl border border-border px-4 active:scale-[0.98] aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function ModeSettings() {
  const today = useToday();
  const data = useLive(load, null);
  const [name, setName] = useState("");
  if (!today || !data) return null;

  const items: [Droppable, string][] = [
    ["rawatib", "الرواتب"],
    ["sunnahFast", "صيام السنن"],
    ...data.habits.filter((h) => !h.deletedAt && !h.archivedFrom).map((h): [Droppable, string] => [`habit:${h.id}`, h.name]),
  ];

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await createMode(name.trim());
    setName("");
  }

  return (
    <section className="max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-bold">الأوضاع المخصصة</h2>
      <p className="text-sm text-muted">الفرائض وصيام رمضان والقرآن والأذكار لا تسقط بأي وضع.</p>
      <form onSubmit={submit} className="flex gap-2">
        <input className="min-h-11 flex-1 rounded-xl border border-border bg-card px-3" aria-label="اسم الوضع"
          placeholder="مرض، اختبارات، إجازة" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className={btn}>إضافة</button>
      </form>

      {data.modes.filter((m) => !m.deletedAt && !m.builtIn).map((mode) => {
        const active = data.periods.some((p) => p.modeId === mode.id && covers(p, today));
        const drops = data.versions
          .filter((v) => v.modeId === mode.id && v.from <= today)
          .sort((a, b) => a.from.localeCompare(b.from))
          .at(-1)?.drops ?? [];
        return (
          <div key={mode.id} className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold">{mode.name}</h3>
              <button className={btn} aria-pressed={active} onClick={() => void toggleCustomMode(mode.id, today)}>
                {active ? "مفعّل" : "تفعيل"}
              </button>
            </div>
            {items.map(([id, label]) => (
              <label key={id} className="flex min-h-11 items-center gap-2">
                <input type="checkbox" checked={drops.includes(id)} onChange={() => void toggleModeDrop(mode.id, id, today)} />
                يُسقط: {label}
              </label>
            ))}
          </div>
        );
      })}
    </section>
  );
}