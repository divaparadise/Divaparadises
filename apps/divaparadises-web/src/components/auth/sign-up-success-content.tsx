"use client";

import { CheckCircle2, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { getSupabase } from "@/lib/supabase/client";

type ResendStatus = "idle" | "sending" | "sent" | "error" | "missing-email";

const PRIMARY =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-iri-violet via-iri-orchid to-iri-rose px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70 disabled:cursor-not-allowed disabled:opacity-60";
const GHOST =
  "inline-flex w-full items-center justify-center rounded-xl border border-iri-line bg-iri-void/50 px-6 py-3 text-sm text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70";
const INPUT =
  "w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 text-sm text-iri-ivory placeholder:text-iri-mist/50 outline-none transition focus:border-iri-gold/60 focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60";

/**
 * เนื้อหาหน้า `/auth/register/success` — แสดงอีเมล + ปุ่มส่งอีเมลยืนยันใหม่
 * ---------------------------------------------------------------------------
 * - ถ้ามี `email` มาพร้อมลิงก์ → แสดงกล่องอีเมลให้ทันที
 * - ถ้าไม่มี (เช่นมาจากหน้าลิงก์หมดอายุ) → ให้กรอกอีเมลเองแล้วกดส่งใหม่ได้
 */
export function SignUpSuccessContent({ email = "" }: { email?: string }) {
  const [status, setStatus] = useState<ResendStatus>("idle");
  const [emailValue, setEmailValue] = useState(email);
  const [errorMessage, setErrorMessage] = useState("");

  const trimmedEmail = emailValue.trim();

  async function handleResend() {
    if (!trimmedEmail) {
      setStatus("missing-email");
      return;
    }

    try {
      setStatus("sending");
      setErrorMessage("");

      const { error } = await getSupabase().auth.resend({
        type: "signup",
        email: trimmedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/auth/confirmed`,
        },
      });

      if (error) throw error;

      setStatus("sent");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "");
      setStatus("error");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-3 text-center">
        <CheckCircle2 className="size-12 text-iri-gold-light" aria-hidden />
        <p className="text-lg font-semibold text-iri-ivory">สร้างบัญชีสำเร็จ</p>
        <p className="text-sm leading-relaxed text-iri-mist">
          เราได้ส่งอีเมลยืนยันไปที่อีเมลของคุณ กรุณายืนยันก่อนเข้าสู่ระบบ
        </p>
      </div>

      {trimmedEmail ? (
        <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-iri-line bg-iri-void/60 px-4 py-3 text-sm text-iri-ivory">
          <Mail className="size-4 text-iri-gold-light" aria-hidden />
          <span className="break-all">{trimmedEmail}</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label
            htmlFor="resend-email"
            className="text-[10px] uppercase tracking-[0.3em] text-iri-mist"
          >
            Email
          </label>
          <input
            id="resend-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={emailValue}
            onChange={(event) => {
              setEmailValue(event.target.value);
              setStatus("idle");
              setErrorMessage("");
            }}
            disabled={status === "sending"}
            className={INPUT}
          />
          <span className="text-[11px] text-iri-mist/70">
            กรอกอีเมลที่ใช้สมัคร เพื่อขอลิงก์ยืนยันใหม่
          </span>
        </div>
      )}

      {status === "sent" ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          ส่งอีเมลยืนยันใหม่แล้ว — กรุณาตรวจสอบกล่องจดหมาย
        </p>
      ) : null}

      {status === "missing-email" ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          กรุณากรอกอีเมลก่อนกดส่งอีกครั้ง
        </p>
      ) : null}

      {status === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          ส่งอีเมลไม่สำเร็จ กรุณาลองใหม่ภายหลัง
          {errorMessage ? ` (${errorMessage})` : ""}
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleResend}
        disabled={status === "sending"}
        className={PRIMARY}
      >
        {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : null}
        {status === "sending" ? "กำลังส่ง…" : "ส่งอีเมลยืนยันอีกครั้ง"}
      </button>

      <Link
        href={
          trimmedEmail ? `/auth/login?email=${encodeURIComponent(trimmedEmail)}` : "/auth/login"
        }
        className={GHOST}
      >
        ไปหน้าเข้าสู่ระบบ
      </Link>
    </div>
  );
}