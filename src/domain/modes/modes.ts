import type { DayKey, ModePeriod } from "@/data/types";
import { addDays } from "@/domain/day/day";

export type Builtin = "excuse" | "travel";
export type Requirement = "required" | "optional" | "exempt";

export function activeModes(periods: ModePeriod[], day: DayKey): Set<Builtin> {
  return new Set(
    periods
      .filter((p) => !p.deletedAt && p.from <= day && (!p.to || day <= p.to))
      .map((p) => p.modeId as Builtin),
  );
}

export function requirementFor(item: "fard" | "rawatib" | "adhkar", modes: ReadonlySet<Builtin>): Requirement {
  if (modes.has("excuse") && item !== "adhkar") return "exempt";
  if (modes.has("travel") && item === "rawatib") return "optional";
  return "required";
}

/** يعيد السجلات التي يجب حفظها عند تبديل الوضع ابتداءً من يوم محدد */
export function planToggle(periods: ModePeriod[], mode: Builtin, day: DayKey, id: string, now: number): ModePeriod[] {
  const mine = periods.filter((p) => !p.deletedAt && p.modeId === mode);
  const on = activeModes(mine, day).has(mode);
  const changes = mine
    .filter((p) => (on ? !p.to || p.to >= day : p.from > day))
    .map((p) =>
      p.from >= day
        ? { ...p, deletedAt: now, updatedAt: now }
        : { ...p, to: addDays(day, -1), updatedAt: now },
    );
  return on ? changes : [...changes, { id, modeId: mode, from: day, createdAt: now, updatedAt: now }];
}