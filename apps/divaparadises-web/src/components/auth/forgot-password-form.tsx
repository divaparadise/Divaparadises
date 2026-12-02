"use client";

import { Loader2, MailCheck } from "lucide-react";
import { useState } from "react";

import { getSupabase } from "@/lib/supabase/client";

const INPUT =
  "w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 text-sm text-iri-ivory placeholder:text-iri-mist/50 outline-none transition focus:border-iri-gold/60 focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60";
const LABEL = "text-[10px] uppercase tracking-[0.3em] text-iri-mist";
const PRIMARY =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-iri-violet via-iri-orchid to-iri-rose px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_-18px_rgba(192,38,211,0.9)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70 disabled:cursor-not-allowed disabled:opacity-60";

/** ขอลิงก์รีเซ็ตรหัสผ่าน — ข้อความผลลัพธ์เหมือนกันทุกกรณี (กัน email enumeration) */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const { error: resetError } = await getSupabase().auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,
        },
      );

      // ไม่แสดงว่าเกิดจากอีเมลไม่มีในระบบหรือไม่
      if (resetError && resetError.status !== 429) {
        setDone(true);
        return;
      }

      setDone(true);
    } catch {
      setDone(true);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-col gap-3">
        <p
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          ถ้าอีเมลนี้มีอยู่ในระบบ เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ไปแล้ว
        </p>
        <p className="text-[11px] leading-relaxed text-iri-mist/70">
          กรุณาตรวจสอบกล่องจดหมายและโฟลเดอร์สแปม ลิงก์จะมีอายุจำกัด
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="forgot-email" className={LABEL}>
          Email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={loading}
          className={INPUT}
        />
      </div>

      <button type="submit" disabled={loading} className={PRIMARY}>
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <MailCheck className="size-4" />
        )}
        {loading ? "กำลังส่ง…" : "ส่งลิงก์ตั้งรหัสผ่านใหม่"}
      </button>
    </form>
  );
}