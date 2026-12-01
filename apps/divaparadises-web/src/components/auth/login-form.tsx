"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  AUTH_PRIMARY_BUTTON_CLASS,
  AuthField,
  AuthInput,
} from "@/components/auth/auth-field";

type LoginResponse = {
  success: boolean;
  error?: string;
  message?: string;
  code?: string;
};

type LoginFormProps = {
  redirectTo?: string;
  defaultEmail?: string;
};

export function LoginForm({ redirectTo = "/dashboard", defaultEmail = "" }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNeedsVerification(false);
    setIsRateLimited(false);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = (await response.json()) as LoginResponse;

      if (!response.ok || !data.success) {
        setError(data.message ?? data.error ?? "เข้าสู่ระบบไม่สำเร็จ");
        setNeedsVerification(data.code === "EMAIL_NOT_VERIFIED");
        setIsRateLimited(data.code === "RATE_LIMITED" || response.status === 429);
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSubmitting(false);
    }
  }

  const resendHref = email.trim()
    ? `/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`
    : "/verify-email";

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </p>
      ) : null}

      {needsVerification ? (
        <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-[12px] leading-relaxed text-amber-100">
          ยังไม่ได้ยืนยันอีเมล?{" "}
          <Link href={resendHref} className="font-medium text-brand-soft underline underline-offset-4">
            ขอลิงก์ยืนยันใหม่
          </Link>
        </p>
      ) : null}

      {isRateLimited ? (
        <p className="rounded-xl border border-line bg-surface/60 px-4 py-3 text-[12px] leading-relaxed text-muted">
          ถูกล็อกชั่วคราวจากการพยายามหลายครั้ง — รอตามเวลาที่ระบุ หรือรีเซ็ตระหว่างพัฒนาด้วย{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-paper">
            npm run db:reset-rate-limits
          </code>
        </p>
      ) : null}

      <AuthField id="email" label="Email">
        <AuthInput
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder="you@example.com"
          required
          disabled={isSubmitting}
          inputMode="email"
        />
      </AuthField>

      <AuthField id="password" label="Password">
        <AuthInput
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          placeholder="••••••••"
          required
          disabled={isSubmitting}
        />
      </AuthField>

      <button type="submit" disabled={isSubmitting} className={`${AUTH_PRIMARY_BUTTON_CLASS} mt-1`}>
        {isSubmitting ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
      </button>

      <p className="text-center text-[11px] leading-relaxed text-muted/60">
        Demo: <span className="text-brand-soft">demo@divaparadises.local</span> ·{" "}
        <span className="text-brand-soft">Demo#2026!</span>
      </p>
    </form>
  );
}
