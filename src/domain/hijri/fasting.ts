export type FastKind = "ramadan" | "shawwal" | "dhulHijjah" | "whiteDays" | "tasua" | "mondayThursday";

/** العيدان وأيام التشريق */
export const isForbidden = (month: number, day: number) =>
  (month === 10 && day === 1) || (month === 12 && day >= 10 && day <= 13);

/** weekday: الأحد 0 */
export function fastKinds(month: number, day: number, weekday: number): FastKind[] {
  if (month === 9) return ["ramadan"];
  if (isForbidden(month, day)) return [];
  const kinds: FastKind[] = [];
  if (month === 10) kinds.push("shawwal");
  if (month === 12 && day <= 9) kinds.push("dhulHijjah");
  if (day >= 13 && day <= 15) kinds.push("whiteDays");
  if (month === 1 && (day === 9 || day === 10)) kinds.push("tasua");
  if (weekday === 1 || weekday === 4) kinds.push("mondayThursday");
  return kinds;
}