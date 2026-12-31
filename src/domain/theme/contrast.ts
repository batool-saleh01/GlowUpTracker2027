import type { Palette } from "@/data/types";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

export const isWeak = (p: Palette) => contrast(p.text, p.background) < 4.5 || contrast(p.text, p.card) < 4.5;

export function tokens(p: Palette): Record<string, string> {
  const onPrimary = [p.background, "#000000", "#FFFFFF"].sort((a, b) => contrast(b, p.primary) - contrast(a, p.primary))[0];
  return {
    "--bg": p.background, "--card": p.card, "--primary": p.primary, "--secondary": p.secondary, "--text": p.text,
    "--on-primary": onPrimary,
    "--secondary-text": contrast(p.secondary, p.card) >= 4.5 ? p.secondary : p.text,
    "--border": `color-mix(in srgb, ${p.text} 14%, ${p.background})`,
    "--muted": `color-mix(in srgb, ${p.text} 72%, ${p.background})`,
  };
}