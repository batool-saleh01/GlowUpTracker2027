"use client";
import { useState, type FormEvent } from "react";
import { deleteGoal, updateGoal } from "@/data/goals";
import type { Category, Goal } from "@/data/types";
import { isValidRange } from "@/domain/score/goal";
import { categories } from "@/features/habits/HabitForm";

const field = "min-h-11 w-full rounded-xl border border-border bg-card px-3";
const num = (v: string) => (v.trim() === "" || !Number.isFinite(Number(v)) ? undefined : Number(v));

export default function GoalSheet({ goal, onClose }: { goal: Goal; onClose: () => void }) {
  const [name, setName] = useState(goal.name);
  const [category, setCategory] = useState(goal.category);
  const [tool, setTool] = useState(goal.tool ?? "");
  const [start, setStart] = useState(goal.start?.toString() ?? "");
  const [target, setTarget] = useState(goal.target?.toString() ?? "");
  const [confirm, setConfirm] = useState(false);
  const valid = isValidRange(num(start), num(target));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || !name.trim()) return;
    await updateGoal(goal.id, { name: name.trim(), category, tool: tool.trim() || undefined, start: num(start), target: num(target) });
    onClose();
  }

  return (
    <dialog ref={(el) => { if (el && !el.open) el.showModal(); }} onClose={onClose}
      className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto w-full max-w-lg rounded-t-3xl bg-card p-4 text-text backdrop:bg-black/40">
      <form onSubmit={submit} className="space-y-2">
        <input className={field} aria-label="اسم الهدف" value={name} onChange={(e) => setName(e.target.value)} />
        <select className={field} aria-label="الفئة" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {Object.entries(categories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <input className={`${field} font-data`} inputMode="decimal" aria-label="قيمة البداية" placeholder="قيمة البداية" value={start} onChange={(e) => setStart(e.target.value)} />
        <input className={`${field} font-data`} inputMode="decimal" aria-label="قيمة الهدف" placeholder="قيمة الهدف" value={target} onChange={(e) => setTarget(e.target.value)} />
        <input className={field} aria-label="الأداة المساعدة" placeholder="الأداة المساعدة (اختياري)" value={tool} onChange={(e) => setTool(e.target.value)} />
        {!valid && <p role="alert">قيمة الهدف تساوي قيمة البداية، فلا يمكن قياس التقدم.</p>}
        <div className="flex gap-2">
          <button type="submit" disabled={!valid} className="min-h-11 rounded-xl bg-primary px-4 text-on-primary disabled:opacity-40">حفظ</button>
          <button type="button" className="min-h-11 px-3" onClick={onClose}>إلغاء</button>
          <button type="button" className="ms-auto min-h-11 px-3 text-muted"
            onClick={() => (confirm ? void deleteGoal(goal.id).then(onClose) : setConfirm(true))}>
            {confirm ? "تأكيد الحذف" : "حذف"}
          </button>
        </div>
      </form>
    </dialog>
  );
}