import type { Dropped } from "@/domain/modes/drops";
import { requirementFor, type Builtin, type Requirement } from "@/domain/modes/modes";
import { score, type ScoreItem } from "./score";

export type DeenDay = {
  modes: ReadonlySet<Builtin>;
  dropped: Dropped;
  prayersDone: number;
  rakaat: number;
  rakaatTarget: number;
  adhkarDone: number;
  quranDone: boolean;
  ramadanFasted?: boolean; // undefined خارج رمضان
  habits: { id: string; done: boolean; counts: boolean }[];
};

const item = (done: number, target: number, requirement: Requirement): ScoreItem => ({ done, target, requirement });

export function deenPercent(d: DeenDay) {
  const fard = requirementFor("fard", d.modes);
  const items = [
    ...Array.from({ length: 5 }, (_, i) => item(i < d.prayersDone ? 1 : 0, 1, fard)),
    item(d.rakaat, d.rakaatTarget, d.dropped.has("rawatib") ? "exempt" : requirementFor("rawatib", d.modes)),
    item(Math.min(d.adhkarDone, 1), 1, "required"),
    item(d.adhkarDone > 1 ? 1 : 0, 1, "required"),
    item(d.quranDone ? 1 : 0, 1, "required"),
    ...d.habits.map((h) =>
      item(h.done ? 1 : 0, 1, d.dropped.has(`habit:${h.id}`) ? "exempt" : h.counts ? "required" : "optional")),
  ];
  if (d.ramadanFasted !== undefined) {
    const requirement = d.modes.has("excuse") ? "exempt" : d.modes.has("travel") ? "optional" : "required";
    items.push(item(d.ramadanFasted ? 1 : 0, 1, requirement));
  }
  return score(items);
}