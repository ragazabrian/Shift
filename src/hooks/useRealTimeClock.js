/* Brix Platform · Real-Time System Clock, Greeting & Calendar Date Hook (1-Second Live Tick)
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import { useEffect, useState } from "react";

function snapshot(d = new Date()) {
  const hr = d.getHours();
  const greeting = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
  const year = d.getFullYear();
  const month = d.getMonth();
  const day = d.getDate();
  const isoToday = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return {
    now: d,
    year,
    month,
    day,
    hour: hr,
    isoToday,
    greeting,
    weekdayShort: d.toLocaleDateString("en-US", { weekday: "short" }),
    weekdayLong: d.toLocaleDateString("en-US", { weekday: "long" }),
    monthShort: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    monthLong: d.toLocaleDateString("en-US", { month: "long" }),
    timeShort: d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    timeWithSeconds: d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }),
    fullDateLabel: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
  };
}

export function useRealTimeClock(intervalMs = 1000) {
  const [clock, setClock] = useState(() => snapshot());

  useEffect(() => {
    const id = setInterval(() => setClock(snapshot()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return clock;
}

export function isoOffsetDays(days = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
