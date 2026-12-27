import { create } from "zustand";
import { getSetting, setSetting } from "@/data/settings";
import type { ModeChoice } from "@/shared/theme/mode";

export type ThemeId = "nature" | "warm" | "focus";

type Appearance = {
  theme: ThemeId;
  mode: ModeChoice;
  load: () => Promise<void>;
  setTheme: (theme: ThemeId) => void;
  setMode: (mode: ModeChoice) => void;
};

export const useAppearance = create<Appearance>()((set) => ({
  theme: "nature",
  mode: "auto",
  load: async () => {
    const theme = await getSetting<ThemeId>("theme");
    const mode = await getSetting<ModeChoice>("mode");
    set({ theme: theme ?? "nature", mode: mode ?? "auto" });
  },
  setTheme: (theme) => { set({ theme }); void setSetting("theme", theme); },
  setMode: (mode) => { set({ mode }); void setSetting("mode", mode); },
}));