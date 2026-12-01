"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type ResendResponse = {
  success: boolean;
  message?: string;
  error?: string;
  verificationUrl?: string;
};

const INPUT_CLASS =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-paper placeholder:text-muted/60 outline-none transition focus:border-brand/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-brand/30 disabled:opacity-60";

type ResendVerificationFormProps = {
  defaultEmail?: string;
};

export function ResendVerificationForm({ defaultEmail = "" }: ResendVerificationFormProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [message, setMessage] = useState<string | null>(null);
  const [verificationUrl, setVerificationUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setVerificationUrl(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = (await response.json()) as ResendResponse;

      if (!response.ok || !data.success) {
        setError(data.error ?? "ขอ token ใหม่ไม่สำเร็จ");
        return;
      }

      setMessage(data.message ?? "สร้างลิงก์ยืนยันใหม่แล้ว");
      setVerificationUrl(data.verificationUrl ?? null);
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-3" noValidate>
      {message ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"
        >
          {message}
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </p>
      ) : null}

      {verificationUrl ? (
        <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-[12px] leading-relaxed text-amber-100">
          <p className="font-medium">Local only — verification link (ยังไม่ต่อ email provider)</p>
          <Link
            href={verificationUrl}
            className="mt-1 block break-all text-brand-soft underline underline-offset-4"
          >
            {verificationUrl}
          </Link>
        </div>
      ) : null}

      <label htmlFor="resend-email" className="text-[11px] uppercase tracking-[0.3em] text-muted">
        Email
      </label>

      <input
        id="resend-email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        disabled={isSubmitting}
        className={INPUT_CLASS}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm text-paper backdrop-blur-md transition hover:border-brand/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? "Sending…" : "Resend verification link"}
      </button>
    </form>
  );
}
