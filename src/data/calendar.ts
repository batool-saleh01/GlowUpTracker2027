import { db } from "./db";
import { uid } from "./id";
import { getHijriOffsets, getSetting } from "./settings";
import type { CalendarEvent } from "./types";

export type Lead = "hijri" | "gregorian";
export type View = "both" | Lead;

export async function getCalendar() {
  return {
    events: (await db.events.toArray()).filter((e) => !e.deletedAt),
    offsets: await getHijriOffsets(),
    lead: (await getSetting<Lead>("calendar:lead")) ?? "gregorian",
    view: (await getSetting<View>("calendar:view")) ?? "both",
  };
}

export type EventInput = Omit<CalendarEvent, "id" | "createdAt" | "updatedAt" | "deletedAt">;

export async function saveEvent(input: EventInput, old?: CalendarEvent) {
  const now = Date.now();
  await db.events.put({ ...input, id: old?.id ?? uid(), createdAt: old?.createdAt ?? now, updatedAt: now });
}
export const deleteEvent = (id: string) => db.events.update(id, { deletedAt: Date.now(), updatedAt: Date.now() });