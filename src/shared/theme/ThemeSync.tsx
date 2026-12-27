"use client";
import { useEffect } from "react";
import { useAppearance } from "@/shared/stores/appearance";
import { applyMode } from "./mode";

export default function ThemeSync() {
  const { theme, mode, load } = useAppearance();

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    const update = () => applyMode(mode);
    update();
    const timer = setInterval(update, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [mode]);

  return null;
}