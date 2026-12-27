export function adhkarPeriod(now: Date, dayEndHour = 4): "morning" | "evening" {
  const hour = now.getHours();
  return hour >= dayEndHour && hour < 15 ? "morning" : "evening";
}