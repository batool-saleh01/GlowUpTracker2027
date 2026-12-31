"use client";
import { useState, type FormEvent } from "react";
import { getBody, saveProfile } from "@/data/body";
import { setSetting } from "@/data/settings";
import type { Trend } from "@/data/types";
import { useLive } from "@/data/useLive";
import { diffDays } from "@/domain/day/day";
import { measures, navyFat } from "@/domain/bodyfat/body";
import { useToday } from "@/shared/stores/useToday";
import Figure from "./Figure";
import MeasurePanel from "./MeasurePanel";

const field = "min-h-11 rounded-xl border border-border bg-card px-3";

export default function BodyPage() {
  const today = useToday();
  const data = useLive(getBody, null);
  const [key, setKey] = useState("weight");
  const [sex, setSex] = useState<"female" | "male">("female");
  const [age, setAge] = useState("");
  const [goal, setGoal] = useState<Trend>("keep");
  if (!today || !data) return null;
  const year = Number(today.slice(0, 4));
  const { profile, values, units, types } = data;

  if (!profile) {
    async function setup(e: FormEvent) {
      e.preventDefault();
      const n = Number(age);
      if (Number.isInteger(n) && n > 0 && n < 120) await saveProfile(sex, year - n, goal);
    }
    return (
      <form onSubmit={setup} className="mx-auto flex max-w-sm flex-col gap-2">
        <select className={field} aria-label="الجنس" value={sex} onChange={(e) => setSex(e.target.value as typeof sex)}>
          <option value="female">أنثى</option><option value="male">ذكر</option>
        </select>
        <input className={field} inputMode="numeric" aria-label="العمر" placeholder="العمر" value={age} onChange={(e) => setAge(e.target.value)} />
        <select className={field} aria-label="الهدف" value={goal} onChange={(e) => setGoal(e.target.value as Trend)}>
          <option value="down">إنقاص</option><option value="up">زيادة</option><option value="keep">ثبات</option>
        </select>
        <button type="submit" className="min-h-11 rounded-xl bg-primary text-on-primary">ابدئي</button>
      </form>
    );
  }

  const latest = Object.fromEntries(values.map((v) => [v.typeId, v.value]));
  const fat = navyFat(profile.sex, latest);
  const measure = measures.find((m) => m.key === key)!;
  const lastDay = values.at(-1)?.day;
  const sides = measure.sided ? (["right", "left"] as const) : [undefined];
  const missing = measures.filter((m) => latest[m.key] === undefined).map((m) => m.name);

  return (
    <div className="space-y-4">
      {(!lastDay || diffDays(today, lastDay) >= 14) && (
        <p role="status" className="rounded-xl border-2 border-secondary p-3">حان وقت القياس (كل أسبوعين).</p>
      )}
      <div className="flex flex-wrap gap-2">
        <select className={field} aria-label="القياس" value={key} onChange={(e) => setKey(e.target.value)}>
          {measures.map((m) => <option key={m.key} value={m.key}>{m.name}</option>)}
        </select>
        <select className={field} aria-label="الوحدات" value={units} onChange={(e) => void setSetting("body:units", e.target.value)}>
          <option value="metric">سم / كغ</option><option value="imperial">إنش / رطل</option>
        </select>
      </div>
      {fat !== null && <p>نسبة الدهون: <span className="font-data">{fat}%</span> <span className="text-muted">(تقديرية وغير دقيقة)</span></p>}
      <div className="grid gap-4 md:grid-cols-2">
        <Figure sex={profile.sex} selected={key} onPick={setKey} />
        <div className="space-y-3">
          {sides.map((side) => (
            <MeasurePanel key={`${key}:${side ?? ""}`} measure={measure} side={side} units={units} today={today}
              goal={types.find((t) => t.id === key)?.goal ?? profile.goal}
              rows={values.filter((v) => v.typeId === key && v.side === side)} />
          ))}
        </div>
      </div>
      {missing.length > 0 && <p className="text-sm text-muted">لم يُقَس بعد: {missing.join("، ")}</p>}
    </div>
  );
}