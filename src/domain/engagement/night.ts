export function phraseDay(month: number, day: number, hour: number, dayEndHour = 4) {
  const evening = hour >= 17 || hour < dayEndHour;
  return month === 9 && evening && day >= 19 && day <= 28 ? day + 1 : day;
}