"use client";

import { useSyncExternalStore } from "react";

import { COPYRIGHT_YEAR } from "@/lib/site-content";

/**
 * ปีลิขสิทธิ์ที่อัปเดตอัตโนมัติ
 * ---------------------------------------------------------------------------
 * หน้า Homepage ถูก prerender แบบ static → อ่าน `new Date()` ระหว่าง prerender
 * ไม่ได้ (Next 16 Cache Components จะรายงาน error) จึงใช้ `useSyncExternalStore`
 * แบบเดียวกับ <ClientDate />:
 *   - snapshot ฝั่ง server = COPYRIGHT_YEAR (ค่าคงที่ใน site-content)
 *   - หลัง hydrate อ่านปีปัจจุบันครั้งเดียว (timezone Asia/Bangkok) แล้ว cache ไว้
 * ผลลัพธ์: ขึ้นปีใหม่เองอัตโนมัติเมื่อขึ้นศักราชใหม่ โดยไม่ต้องแก้โค้ด
 */
const YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  timeZone: "Asia/Bangkok",
});

const subscribe = () => () => {};

let cachedYear = 0;

function getClientSnapshot() {
  if (!cachedYear) {
    const parsed = Number(YEAR_FORMATTER.format(new Date()));
    cachedYear = Number.isFinite(parsed) ? parsed : COPYRIGHT_YEAR;
  }

  return cachedYear;
}

function getServerSnapshot() {
  return COPYRIGHT_YEAR;
}

export function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  return <span suppressHydrationWarning>{year}</span>;
}
