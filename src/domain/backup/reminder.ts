import type { DayKey } from "@/data/types";
import { diffDays } from "@/domain/day/day";

export const shouldRemind = (enabled: boolean, last: DayKey | undefined, today: DayKey) =>
  enabled && (!last || diffDays(today, last) >= 7);