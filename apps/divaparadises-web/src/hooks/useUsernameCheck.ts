"use client";

import { useEffect, useState } from "react";

import { getSupabase } from "@/lib/supabase/client";

export const USERNAME_PATTERN = /^[a-zA-Z0-9._]+$/;

export type UsernameStatus =
  | "idle"
  | "invalid"
  | "checking"
  | "available"
  | "taken"
  | "error";

type CheckState = {
  status: UsernameStatus;
  username: string;
};

const INITIAL_STATE: CheckState = { status: "idle", username: "" };

/** ตรวจรูปแบบ username (ใช้ทั้งใน hook และฟอร์ม) */
export function validateUsername(username: string): string | null {
  if (!username) return "Username is required.";
  if (username.length < 3 || username.length > 30)
    return "Username must be 3–30 characters.";
  if (!USERNAME_PATTERN.test(username))
    return "Use a–z, A–Z, 0–9, dot (.) and underscore (_) only.";

  return null;
}

/**
 * Real-time username availability check
 * ---------------------------------------------------------------------------
 * - Debounce 500ms (ไม่ยิง query ทุกครั้งที่พิมพ์)
 * - ยกเลิก request เก่าเมื่อ username เปลี่ยน (กัน race condition)
 * - ใช้ RPC `check_username_available` ซึ่งคืนเฉพาะ boolean
 *   (ไม่ต้องเปิดให้ anon อ่านตาราง profiles โดยตรง)
 */
export function useUsernameCheck(username: string, debounceMs = 500) {
  const [state, setState] = useState<CheckState>(INITIAL_STATE);

  const value = username.trim();
  const validationError = validateUsername(value);

  useEffect(() => {
    if (!value || validationError) return;

    let cancelled = false;

    const timer = setTimeout(() => {
      if (cancelled) return;

      setState({ status: "checking", username: value });

      try {
        getSupabase()
          .rpc("check_username_available", { p_username: value })
          .then(({ data, error }) => {
            if (cancelled) return;

            if (error) {
              setState({ status: "error", username: value });
              return;
            }

            setState({ status: data ? "available" : "taken", username: value });
          });
      } catch {
        if (!cancelled) setState({ status: "error", username: value });
      }
    }, debounceMs);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, validationError, debounceMs]);

  const isCurrent = state.username === value;

  const status: UsernameStatus = validationError
    ? "invalid"
    : isCurrent
      ? state.status
      : "idle";

  return { status, isCurrent, validationError };
}