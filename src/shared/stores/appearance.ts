import { create } from "zustand";
import { getSetting, setSetting } from "@/data/settings";
import type { ModeChoice } from "@/shared/theme/mode";

export type ThemeId = "nature" | "warm" | "focus" | `custom:${string}`;

type Appearance = {
  theme: ThemeId;
  mode: ModeChoice;
  fontScale: number;
  load: () => Promise<void>;
  setTheme: (theme: ThemeId) => void;
  setMode: (mode: ModeChoice) => void;
  setFontScale: (fontScale: number) => void;
};

export const useAppearance = create<Appearance>()((set) => ({
  theme: "nature",
  mode: "auto",
  fontScale: 100,
  load: async () => {
    const theme = await getSetting<ThemeId>("theme");
    const mode = await getSetting<ModeChoice>("mode");
    const fontScale = await getSetting<number>("fontScale");
    set({ theme: theme ?? "nature", mode: mode ?? "auto", fontScale: fontScale ?? 100 });
  },
  setTheme: (theme) => { set({ theme }); void setSetting("theme", theme); },
  setMode: (mode) => { set({ mode }); void setSetting("mode", mode); },
  setFontScale: (fontScale) => { set({ fontScale }); void setSetting("fontScale", fontScale); },
}));