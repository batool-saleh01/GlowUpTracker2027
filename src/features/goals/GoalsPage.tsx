"use client";
import { useState } from "react";
import { addGoal, getGoalsData } from "@/data/goals";
import type { Category } from "@/data/types";
import { useLive } from "@/data/useLive";
import { categories } from "@/features/habits/HabitForm";
import { useToday } from "@/shared/stores/useToday";
import GoalCard from "./GoalCard";
import GoalSheet from "./GoalSheet";
import Hero from "./Hero";

export default function GoalsPage() {
  const today = useToday();
  const data = useLive(getGoalsData, null);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState("");
  if (!today || !data) return null;
  const editing = data.goals.find((g) => g.id === editId);

  async function add(category: Category) {
    if (!name.trim()) return;
    const goal = await addGoal(name.trim(), category);
    setName("");
    setEditId(goal.id);
  }

  return (
    <div className="grid gap-4 md:grid-cols-[18rem_1fr] md:items-start">
      <Hero today={today} motto={data.motto} />
      <div className="space-y-3">
        {data.goals.length > 9 && (
          <p role="alert" className="rounded-xl border-2 border-secondary p-3">لديكِ أكثر من 9 أهداف، وقد تعانين من كثرتها.</p>
        )}
        {data.goals.length === 0 && (
          <p className="text-muted">ابدئي بكتابة أول أثر تريدينه في 2027 — نية، عادة، أو رقماً تصِلين إليه</p>
        )}
        <div className="grid gap-3 lg:grid-cols-2">
          {data.goals.map((g) => <GoalCard key={g.id} goal={g} today={today} onEdit={() => setEditId(g.id)} />)}
        </div>
        <div className="space-y-2 rounded-2xl border border-border bg-card p-3">
          <input className="min-h-11 w-full rounded-xl border border-border bg-card px-3" aria-label="اسم هدف جديد"
            placeholder="هدف جديد، ثم اختاري الفئة" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            {(Object.keys(categories) as Category[]).map((c) => (
              <button key={c} disabled={!name.trim()} className="min-h-11 rounded-xl border border-border px-3 disabled:opacity-40"
                onClick={() => void add(c)}>{categories[c]}</button>
            ))}
          </div>
        </div>
      </div>
      {editing && <GoalSheet key={editing.id} goal={editing} onClose={() => setEditId("")} />}
    </div>
  );
}   