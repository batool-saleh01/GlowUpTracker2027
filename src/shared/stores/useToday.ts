"use client";
import { useSyncExternalStore } from "react";
import { getDayEndHour } from "@/data/settings";
import { useLive } from "@/data/useLive";
import { dayKeyOf } from "@/domain/day/day";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}
export function useToday() {
  const hour = useLive(getDayEndHour, 4);
  return useSyncExternalStore(subscribe, () => dayKeyOf(new Date(), hour), () => null);
}