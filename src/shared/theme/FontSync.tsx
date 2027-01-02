"use client";
import { useEffect } from "react";
import { getFont } from "@/data/prefs";
import { useLive } from "@/data/useLive";

export default function FontSync() {
  const font = useLive(getFont, "plex");
  useEffect(() => { document.documentElement.dataset.font = font; }, [font]);
  return null;
}