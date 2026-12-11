"use client";

import { useEffect, useState } from "react";

const ZONE = "Asia/Karachi";

/** Offset of a time zone from UTC, in minutes, at the given moment. */
function offset(zone: string | undefined, at: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const local = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((local - at.getTime()) / 60000);
}

function describe(now: Date) {
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "numeric", minute: "2-digit", hour12: true })
    .format(now)
    .replace(/\s/g, " ");
  const diff = offset(ZONE, now) - offset(undefined, now);
  if (diff === 0) return `${time} there, the same time as you`;
  const hours = Math.abs(diff) / 60;
  const amount = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  return `${time} there, ${amount} ${hours === 1 ? "hour" : "hours"} ${diff > 0 ? "ahead of" : "behind"} you`;
}

/** The time in Lahore now, and how far it is from the visitor's own clock. Shown once the page runs. */
export function LocalTime({ className }: { className?: string }) {
  const [text, setText] = useState("");

  useEffect(() => {
    const update = () => setText(describe(new Date()));
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!text) return null;
  return <span className={className}>{text}</span>;
}
