import type { DayKey } from "./types";
import { getSetting } from "./settings";

export const getReminder = async () => ({
  enabled: (await getSetting<boolean>("backup:remind")) ?? false,
  last: await getSetting<DayKey>("backup:last"),
});
export const getFont = async () => (await getSetting<"plex" | "tajawal">("font")) ?? "plex";