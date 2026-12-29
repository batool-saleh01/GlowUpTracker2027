import type { DayKey, Droppable, HardDay, Mode, ModePeriod, ModeVersion } from "@/data/types";

export type ModeData = { modes: Mode[]; versions: ModeVersion[]; periods: ModePeriod[]; hardDays: HardDay[] };
export type Dropped = Map<Droppable, string>;

const isDroppable = (item: string): item is Droppable =>
  item === "rawatib" || item === "sunnahFast" || /^habit:.+/.test(item);

export function droppedOn(day: DayKey, { modes, versions, periods, hardDays }: ModeData): Dropped {
  const dropped: Dropped = new Map();
  const add = (items: string[], reason: string) =>
    items.filter(isDroppable).forEach((item) => dropped.set(item, reason));

  for (const p of periods) {
    if (p.deletedAt || p.from > day || (p.to && p.to < day)) continue;
    const mode = modes.find((m) => m.id === p.modeId && !m.deletedAt && !m.builtIn);
    if (!mode) continue;
    const version = versions
      .filter((v) => !v.deletedAt && v.modeId === mode.id && v.from <= day)
      .sort((a, b) => a.from.localeCompare(b.from))
      .at(-1);
    add(version?.drops ?? [], mode.name);
  }
  for (const h of hardDays) if (!h.deletedAt && h.day === day) add(h.optionalItems, "يوم صعب");
  return dropped;
}