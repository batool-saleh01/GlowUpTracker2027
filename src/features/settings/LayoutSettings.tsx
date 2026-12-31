"use client";
import { getNav } from "@/data/nav";
import { setSetting } from "@/data/settings";
import { useLive } from "@/data/useLive";
import { orderTabs } from "@/domain/theme/order";
import { useAppearance } from "@/shared/stores/appearance";
import { tabs } from "@/shared/layout/nav";

const initial = { order: [] as string[], deenName: "" };
const names: Record<string, string> = { goals: "2027", deen: "الدين", habits: "العادات", money: "المال", lists: "قوائم" };
const btn = "min-h-11 min-w-11 rounded-xl border border-border px-3 aria-pressed:bg-primary aria-pressed:text-on-primary disabled:opacity-40";

export default function LayoutSettings() {
  const nav = useLive(getNav, initial);
  const { fontScale, setFontScale } = useAppearance();
  const ids = orderTabs(tabs, nav.order).map((t) => t.id);

  function move(i: number) {
    const next = [...ids];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    void setSetting("nav:order", next);
  }

  return (
    <section className="max-w-xl space-y-3 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-bold">حجم الخط</h2>
      <div className="flex gap-2">
        {([[90, "صغير"], [100, "عادي"], [115, "كبير"], [130, "أكبر"]] as const).map(([v, label]) => (
          <button key={v} className={btn} aria-pressed={fontScale === v} onClick={() => setFontScale(v)}>{label}</button>
        ))}
      </div>
      <h2 className="font-bold">ترتيب التبويبات</h2>
      {ids.map((id, i) => (
        <div key={id} className="flex items-center gap-2">
          <span className="flex-1">{id === "deen" && nav.deenName ? nav.deenName : names[id]}</span>
          <button className={btn} aria-label={`تقديم ${names[id]}`} disabled={i === 0} onClick={() => move(i)}>↑</button>
        </div>
      ))}
      <input key={nav.deenName} defaultValue={nav.deenName} className="min-h-11 w-full rounded-xl border border-border bg-card px-3"
        aria-label="اسم التبويب الديني" placeholder="اسم التبويب الديني"
        onBlur={(e) => void setSetting("nav:deenName", e.target.value.trim())} />
    </section>
  );
}