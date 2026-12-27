"use client";
import { useSyncExternalStore } from "react";
import { getDayEndHour } from "@/data/settings";
import { useLive } from "@/data/useLive";
import { adhkarPeriod } from "@/domain/day/adhkar";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}
export function useAdhkarPeriod() {
  const hour = useLive(getDayEndHour, 4);
  return useSyncExternalStore(subscribe, () => adhkarPeriod(new Date(), hour), () => null);
}