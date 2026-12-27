export type QuranInput = { count?: number; from?: number; to?: number };

/** بداية ونهاية صحيحتان تغلبان العدد. null تعني إدخالًا غير صالح */
export function quranCount({ count, from, to }: QuranInput): number | null {
  if (from !== undefined || to !== undefined) {
    if (from === undefined || to === undefined) return null;
    const valid = Number.isInteger(from) && Number.isInteger(to) && from > 0 && to >= from;
    return valid ? to - from + 1 : null;
  }
  return count !== undefined && Number.isFinite(count) && count > 0 ? count : null;
}