"use client";
import { useState, type FormEvent } from "react";
import { addTheme, deleteTheme, getThemes } from "@/data/themes";
import type { CustomTheme, Palette } from "@/data/types";
import { useLive } from "@/data/useLive";
import { isWeak } from "@/domain/theme/contrast";
import { useAppearance } from "@/shared/stores/appearance";

const none: CustomTheme[] = [];
const labels: Record<keyof Palette, string> = { background: "الخلفية", card: "البطاقات", primary: "الأساسي", secondary: "الثانوي", text: "النص" };
const start: Record<"light" | "dark", Palette> = {
  light: { background: "#F7F9F7", card: "#FFFFFF", primary: "#4A6B5D", secondary: "#C86D51", text: "#1F2A24" },
  dark: { background: "#141715", card: "#1E2220", primary: "#7CA392", secondary: "#E08B70", text: "#E8ECEA" },
};
const btn = "min-h-11 rounded-xl border border-border px-4 aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function ThemeEditor() {
  const themes = useLive(getThemes, none);
  const { theme, setTheme } = useAppearance();
  const [name, setName] = useState("");
  const [draft, setDraft] = useState(start);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setTheme(`custom:${await addTheme(name.trim(), draft.light, draft.dark)}`);
    setName("");
  }

  return (
    <section className="max-w-xl space-y-3 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-bold">ثيماتي</h2>
      {themes.map((t) => (
        <div key={t.id} className="flex gap-2">
          <button className={btn} aria-pressed={theme === `custom:${t.id}`} onClick={() => setTheme(`custom:${t.id}`)}>{t.name}</button>
          <button className="min-h-11 px-2 text-muted"
            onClick={() => { if (theme === `custom:${t.id}`) setTheme("nature"); void deleteTheme(t.id); }}>حذف</button>
        </div>
      ))}
      <form onSubmit={submit} className="space-y-3">
        <input className="min-h-11 w-full rounded-xl border border-border bg-card px-3" aria-label="اسم الثيم" placeholder="اسم ثيم جديد" value={name} onChange={(e) => setName(e.target.value)} />
        {(["light", "dark"] as const).map((side) => (
          <fieldset key={side} className="flex flex-wrap gap-3">
            <legend>{side === "light" ? "النهاري" : "الليلي"}</legend>
            {(Object.keys(labels) as (keyof Palette)[]).map((k) => (
              <label key={k} className="flex flex-col items-center text-sm">
                <input type="color" className="size-11" value={draft[side][k]}
                  onChange={(e) => setDraft({ ...draft, [side]: { ...draft[side], [k]: e.target.value } })} />
                {labels[k]}
              </label>
            ))}
            {isWeak(draft[side]) && <p role="alert" className="w-full">تحذير: قراءة النص ضعيفة بهذه الألوان.</p>}
          </fieldset>
        ))}
        <button type="submit" className={btn} disabled={!name.trim()}>حفظ الثيم</button>
      </form>
    </section>
  );
}