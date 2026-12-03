"use client";

import { CheckCircle2, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { getSupabase } from "@/lib/supabase/client";

type ResendStatus = "idle" | "sending" | "sent" | "error";

const PRIMARY =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-iri-violet via-iri-orchid to-iri-rose px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70 disabled:cursor-not-allowed disabled:opacity-60";
const GHOST =
  "inline-flex w-full items-center justify-center rounded-xl border border-iri-line bg-iri-void/50 px-6 py-3 text-sm text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70";

/** เนื้อหาหน้า `/auth/sign-up-success` — แสดงอีเมล + ปุ่มส่งอีเมลยืนยันใหม่ */
export function SignUpSuccessContent({ email }: { email: string }) {
  const [status, setStatus] = useState<ResendStatus>("idle");

  async function handleResend() {
    if (!email) return;

    try {
      setStatus("sending");

      const { error } = await getSupabase().auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) throw error;

      setStatus("sent");
    } catch {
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

      {email ? (
        <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-iri-line bg-iri-void/60 px-4 py-3 text-sm text-iri-ivory">
          <Mail className="size-4 text-iri-gold-light" aria-hidden />
          <span className="break-all">{email}</span>
        </div>
      ) : null}

      {status === "sent" ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          ส่งอีเมลยืนยันใหม่แล้ว
        </p>
      ) : null}

      {status === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          ส่งอีเมลไม่สำเร็จ กรุณาลองใหม่ภายหลัง
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleResend}
        disabled={status === "sending" || !email}
        className={PRIMARY}
      >
        {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : null}
        {status === "sending" ? "กำลังส่ง…" : "ส่งอีเมลยืนยันอีกครั้ง"}
      </button>

      <Link href={email ? `/auth/login?email=${encodeURIComponent(email)}` : "/auth/login"} className={GHOST}>
        ไปหน้าเข้าสู่ระบบ
      </Link>
    </div>
  );
}