"use client";

import { Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { getSupabase } from "@/lib/supabase/client";
import { safeNextPath } from "@/lib/supabase/redirect";

const INPUT =
  "w-full rounded-xl border border-iri-line bg-iri-void/70 px-4 py-3 text-sm text-iri-ivory placeholder:text-iri-mist/50 outline-none transition focus:border-iri-gold/60 focus:ring-2 focus:ring-iri-gold/25 disabled:opacity-60";
const LABEL = "text-[10px] uppercase tracking-[0.3em] text-iri-mist";
const PRIMARY =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-iri-violet via-iri-orchid to-iri-rose px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_-18px_rgba(192,38,211,0.9)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70 disabled:cursor-not-allowed disabled:opacity-60";
const GHOST =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-iri-line bg-iri-void/50 px-6 py-3 text-sm text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70 disabled:opacity-60";

type LoginFormProps = { defaultEmail?: string };

type LoginErrorState = { message: string; needsConfirm: boolean };

/** แปลง error จาก Supabase Auth เป็นข้อความภาษาไทยที่ผู้ใช้ไปต่อได้ */
function mapLoginError(err: unknown): LoginErrorState {
  const message = err instanceof Error ? err.message : "";
  const code = (err as { code?: string } | null)?.code ?? "";
  const lower = message.toLowerCase();

  if (code === "email_not_confirmed" || lower.includes("email not confirmed"))
    return {
      message: "อีเมลนี้ยังไม่ได้ยืนยัน — กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ",
      needsConfirm: true,
    };

  if (code === "invalid_credentials" || lower.includes("invalid login credentials"))
    return { message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง", needsConfirm: false };

  if (code === "too_many_requests" || lower.includes("rate limit") || lower.includes("too many"))
    return { message: "พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่", needsConfirm: false };

  if (lower.includes("signups not allowed"))
    return { message: "ไม่พบบัญชีนี้ — กรุณาสมัครสมาชิกก่อนใช้ Magic Link", needsConfirm: false };

  if (lower.includes("provider is not enabled") || lower.includes("unsupported provider"))
    return { message: "ช่องทางนี้ยังไม่เปิดใช้งาน กรุณาใช้อีเมลหรือ Google", needsConfirm: false };

  return {
    message: message || "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่",
    needsConfirm: false,
  };
}

/** Login form — Email/Password, Magic Link และ OAuth (Supabase) */
export function LoginForm({ defaultEmail = "" }: LoginFormProps) {
  const router = useRouter();

  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [magicLoading, setMagicLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const [error, setError] = useState("");
  const [needsConfirm, setNeedsConfirm] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setNeedsConfirm(false);

      const { error: signInError } = await getSupabase().auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) throw signInError;

      const search = new URLSearchParams(window.location.search);
      const next = search.get("next") ?? search.get("from");

      router.push(safeNextPath(next, "/dashboard"));
      router.refresh();
    } catch (err) {
      const mapped = mapLoginError(err);
      setError(mapped.message);
      setNeedsConfirm(mapped.needsConfirm);
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLink() {
    if (!email.trim()) {
      setError("กรุณากรอกอีเมลก่อนขอ Magic Link");
      return;
    }

    try {
      setMagicLoading(true);
      setError("");
      setNeedsConfirm(false);
      setMagicSent(false);

      const search = new URLSearchParams(window.location.search);
      const next = safeNextPath(search.get("next") ?? search.get("from"), "/dashboard");

      const { error: otpError } = await getSupabase().auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
          shouldCreateUser: false,
        },
      });

      if (otpError) throw otpError;

      setMagicSent(true);
    } catch (err) {
      const mapped = mapLoginError(err);
      setError(mapped.message);
    } finally {
      setMagicLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <OAuthButtons />

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-iri-line" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-iri-mist/70">หรือ</span>
        <span className="h-px flex-1 bg-iri-line" />
      </div>

      <form onSubmit={handleLogin} className="flex flex-col gap-4" noValidate>
        {error ? (
          <div className="flex flex-col gap-2">
            <p
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {error}
            </p>

            {needsConfirm && email.trim() ? (
              <Link
                href={`/auth/register/success?email=${encodeURIComponent(email.trim())}`}
                className="self-start text-[11px] text-iri-blush underline underline-offset-4 hover:text-iri-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
              >
                ส่งอีเมลยืนยันอีกครั้ง
              </Link>
            ) : null}
          </div>
        ) : null}

        {magicSent ? (
          <p
            role="status"
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
          >
            ส่ง Magic Link ไปที่ {email} แล้ว — กรุณาตรวจสอบอีเมล
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <label htmlFor="login-email" className={LABEL}>
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loading || magicLoading}
            className={INPUT}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="login-password" className={LABEL}>
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading || magicLoading}
              className={`${INPUT} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-iri-mist transition hover:text-iri-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <Link
            href="/auth/forgot-password"
            className="self-end text-[11px] text-iri-blush underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
          >
            ลืมรหัสผ่าน?
          </Link>
        </div>

        <button type="submit" disabled={loading || magicLoading} className={PRIMARY}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : null}
          {loading ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
        </button>

        <button
          type="button"
          onClick={handleMagicLink}
          disabled={loading || magicLoading || magicSent}
          className={GHOST}
        >
          {magicLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4 text-iri-gold-light" />
          )}
          {magicSent ? "ส่ง Magic Link แล้ว" : "ส่ง Magic Link ทางอีเมล"}
        </button>
      </form>

      <p className="text-center text-[11px] text-iri-mist/70">
        ยังไม่มีบัญชี?{" "}
        <Link
          href="/register"
          className="text-iri-blush underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
        >
          สมัครสมาชิก
        </Link>
      </p>
    </div>
  );
}