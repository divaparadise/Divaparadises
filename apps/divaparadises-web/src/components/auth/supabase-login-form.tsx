"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { safeNextPath } from "@/lib/safe-next-path";
import { getSupabase } from "@/lib/supabase";

type OAuthProvider = "google" | "facebook" | "twitter";

const OAUTH_PROVIDERS: ReadonlyArray<{ id: OAuthProvider; label: string }> = [
  { id: "google", label: "Google" },
  { id: "facebook", label: "Facebook" },
  { id: "twitter", label: "X" },
];

/**
 * Login form (Supabase Auth — password / OAuth)
 * ---------------------------------------------------------------------------
 * - `signInWithPassword` → ล็อกอินแล้วพาไปหน้า `?next=` (กัน open redirect) หรือ `/dashboard`
 * - OAuth → ไป `/auth/callback` เพื่อแลก code เป็น session
 */
export function SupabaseLoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | "">("");
  const [error, setError] = useState("");

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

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
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleOAuth(provider: OAuthProvider) {
    try {
      setError("");
      setOauthLoading(provider);

      const { error: oauthError } = await getSupabase().auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (oauthError) throw oauthError;
    } catch (err) {
      setError(err instanceof Error ? err.message : "OAuth login failed.");
      setOauthLoading("");
    }
  }

  return (
    <div className="w-full rounded-3xl border border-zinc-800 bg-zinc-950/90 p-6 shadow-2xl backdrop-blur sm:p-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-paper sm:text-3xl">Welcome back</h1>
        <p className="mt-2 text-sm text-muted">Sign in to continue to your universe</p>
      </div>

      <div className="flex flex-col gap-2.5">
        {OAUTH_PROVIDERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleOAuth(id)}
            disabled={oauthLoading !== "" || loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-sm text-paper transition hover:border-brand/50 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {oauthLoading === id ? "Redirecting…" : `Continue with ${label}`}
          </button>
        ))}
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-zinc-800" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted/70">or</span>
        <span className="h-px flex-1 bg-zinc-800" />
      </div>

      <form onSubmit={handleLogin} className="flex flex-col gap-4" noValidate>
        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <label htmlFor="login-email" className="text-[10px] uppercase tracking-[0.3em] text-muted">
            Email
          </label>
          <input
            id="login-email"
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
          <label htmlFor="login-password" className="text-[10px] uppercase tracking-[0.3em] text-muted">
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
          <Link
            href="/auth/forgot-password"
            className="self-end text-[11px] text-brand-soft underline-offset-4 hover:underline"
          >
            Forgot your password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-brand via-brand-soft to-brand px-6 py-3 text-sm font-medium text-ink shadow-[0_18px_45px_-20px_rgba(168,85,247,0.9)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-[11px] text-muted/70">
        Don&apos;t have an account?{" "}
        <Link href="/#register" className="text-brand-soft underline-offset-4 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}