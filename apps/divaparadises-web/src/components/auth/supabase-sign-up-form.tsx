"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { getSupabase } from "@/lib/supabase";

/**
 * Sign-up form (Supabase Auth)
 * ---------------------------------------------------------------------------
 * - `signUp` → ส่งอีเมลยืนยัน แล้วพาไปหน้า `/auth/sign-up-success`
 * - ลิงก์�ืนยันอีเมลตั้งค่า `emailRedirectTo` ไปที่ `/protected`
 */
export function SupabaseSignUpForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const { error: signUpError } = await getSupabase().auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/protected`,
        },
      });

      if (signUpError) throw signUpError;

      router.push("/auth/sign-up-success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create an account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full rounded-3xl border border-zinc-800 bg-zinc-950/90 p-6 shadow-2xl backdrop-blur sm:p-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-paper sm:text-3xl">Create your account</h1>
        <p className="mt-2 text-sm text-muted">Start reading, listening and creating</p>
      </div>

      <form onSubmit={handleSignUp} className="flex flex-col gap-4" noValidate>
        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <label htmlFor="signup-email" className="text-[10px] uppercase tracking-[0.3em] text-muted">
            Email
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loading}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-sm text-paper placeholder:text-muted/50 outline-none transition focus:border-brand/60 focus:ring-2 focus:ring-brand/25 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="signup-password" className="text-[10px] uppercase tracking-[0.3em] text-muted">
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="••••••••"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 pr-12 text-sm text-paper placeholder:text-muted/50 outline-none transition focus:border-brand/60 focus:ring-2 focus:ring-brand/25 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted transition hover:text-paper"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="signup-repeat-password"
            className="text-[10px] uppercase tracking-[0.3em] text-muted"
          >
            Repeat password
          </label>
          <input
            id="signup-repeat-password"
            name="repeatPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="••••••••"
            required
            minLength={8}
            value={repeatPassword}
            onChange={(event) => setRepeatPassword(event.target.value)}
            disabled={loading}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-sm text-paper placeholder:text-muted/50 outline-none transition focus:border-brand/60 focus:ring-2 focus:ring-brand/25 disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-brand via-brand-soft to-brand px-6 py-3 text-sm font-medium text-ink shadow-[0_18px_45px_-20px_rgba(168,85,247,0.9)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account…" : "Sign up"}
        </button>
      </form>

      <p className="mt-6 text-center text-[11px] text-muted/70">
        Already have an account?{" "}
        <Link href="/#login" className="text-brand-soft underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}