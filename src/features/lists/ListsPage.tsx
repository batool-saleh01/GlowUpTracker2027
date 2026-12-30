"use client";
import { useState, type FormEvent } from "react";
import { addItem, addList, deleteItem, deleteList, getLists, toggleItem } from "@/data/lists";
import { useLive } from "@/data/useLive";

const field = "min-h-11 min-w-0 flex-1 rounded-xl border border-border bg-card px-3";

function AddRow({ label, onAdd }: { label: string; onAdd: (text: string) => Promise<unknown> }) {
  const [text, setText] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    await onAdd(text.trim());
    setText("");
  }
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input className={field} aria-label={label} placeholder={label} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="min-h-11 rounded-xl border border-border px-4">إضافة</button>
    </form>
  );
}

export default function ListsPage() {
  const data = useLive(getLists, null);
  if (!data) return null;

  return (
    <div className="mx-auto max-w-xl space-y-3">
      <AddRow label="قائمة جديدة" onAdd={addList} />
      {data.lists.map((list) => (
        <section key={list.id} className="space-y-2 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{list.name}</h2>
            <button className="min-h-11 px-2 text-sm text-muted" onClick={() => void deleteList(list.id)}>حذف القائمة</button>
          </div>
          {data.items.filter((i) => i.listId === list.id).map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <label className="flex min-h-11 flex-1 items-center gap-2">
                <input type="checkbox" className="size-5" checked={item.done} onChange={() => void toggleItem(item.id, !item.done)} />
                <span className={item.done ? "text-muted line-through" : ""}>{item.text}</span>
              </label>
              <button className="min-h-11 min-w-11 text-muted" aria-label={`حذف ${item.text}`} onClick={() => void deleteItem(item.id)}>×</button>
            </div>
          ))}
          <AddRow label="عنصر جديد" onAdd={(text) => addItem(list.id, text)} />
        </section>
      ))}
    </div>
  );
}