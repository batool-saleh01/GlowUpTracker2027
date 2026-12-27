"use client";
import { useTranslation } from "react-i18next";
import "@/i18n";
import { useAppearance } from "@/shared/stores/appearance";

const btn =
  "min-h-11 rounded-xl border border-border px-4 transition duration-150 active:scale-[0.98] aria-pressed:bg-primary aria-pressed:text-on-primary";

export default function AppearanceSettings() {
  const { t } = useTranslation();
  const { theme, mode, setTheme, setMode } = useAppearance();

  return (
    <section className="max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6">
      <h1 className="text-2xl font-bold">{t("nav.settings")}</h1>
      <div className="flex flex-wrap gap-2">
        {(["nature", "warm", "focus"] as const).map((id) => (
          <button key={id} className={btn} aria-pressed={theme === id} onClick={() => setTheme(id)}>
            {t(`theme.${id}`)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(["auto", "light", "dark"] as const).map((id) => (
          <button key={id} className={btn} aria-pressed={mode === id} onClick={() => setMode(id)}>
            {t(`mode.${id}`)}
          </button>
        ))}
      </div>
    </section>
  );
}