"use client";
import { useEffect } from "react";
import { getThemes } from "@/data/themes";
import { useLive } from "@/data/useLive";
import type { CustomTheme } from "@/data/types";
import { tokens } from "@/domain/theme/contrast";
import { useAppearance } from "@/shared/stores/appearance";
import { applyMode } from "./mode";

const none: CustomTheme[] = [];
const names = ["--bg", "--card", "--primary", "--secondary", "--text", "--on-primary", "--secondary-text", "--border", "--muted"];

export default function ThemeSync() {
  const { theme, mode, fontScale, load } = useAppearance();
  const themes = useLive(getThemes, none);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { document.documentElement.style.fontSize = `${fontScale}%`; }, [fontScale]);
  useEffect(() => {
    const root = document.documentElement;
    const custom = themes.find((t) => `custom:${t.id}` === theme);
    const update = () => {
      applyMode(mode);
      root.dataset.theme = theme;
      names.forEach((n) => root.style.removeProperty(n));
      if (!custom) return;
      const palette = root.dataset.mode === "dark" ? custom.dark : custom.light;
      Object.entries(tokens(palette)).forEach(([n, v]) => root.style.setProperty(n, v));
    };
    update();
    const timer = setInterval(update, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [theme, mode, themes]);

  return null;
}