"use client";

import { useSyncExternalStore } from "react";

const FORMATTER = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full",
  timeZone: "Asia/Bangkok",
});

/**
 * แสดงวันที่ปัจจุบันฝั่ง client เท่านั้น
 * ---------------------------------------------------------------------------
 * เดิมหน้า dashboard/profile เรียก `new Date()` ใน server component
 * → Next 16 (cacheComponents) รายงาน error "unstable value Date.now() while prerendering"
 *
 * ใช้ useSyncExternalStore: snapshot ฝั่ง server = "" (ค่าว่าง) และคำนวณจริงครั้งเดียว
 * หลัง hydrate (cache ไว้ → snapshot เสถียร ไม่ re-render วน)
 */
const subscribe = () => () => {};

let cachedText = "";

function getClientSnapshot() {
  if (!cachedText) {
    cachedText = FORMATTER.format(new Date());
  }

  return cachedText;
}

function getServerSnapshot() {
  return "";
}

export function ClientDate() {
  const text = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  return <span suppressHydrationWarning>{text || "\u00a0"}</span>;
}
