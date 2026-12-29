export type ModeChoice = "auto" | "light" | "dark";

export const DAY_START = 6;
export const NIGHT_START = 18;

function modeByTime(date: Date): "light" | "dark" {
  const hour = date.getHours();
  return hour >= DAY_START && hour < NIGHT_START ? "light" : "dark";
//   return hour < DAY_START || hour >= NIGHT_START ? "light" : "dark";
}

export function applyMode(choice: ModeChoice) {
  document.documentElement.dataset.mode =
    choice === "auto" ? modeByTime(new Date()) : choice;
}