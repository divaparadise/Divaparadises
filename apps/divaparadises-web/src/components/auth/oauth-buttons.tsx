"use client";

import { useState } from "react";

import { getSupabase } from "@/lib/supabase/client";

type OAuthProvider = "google" | "facebook" | "twitter";

const PROVIDERS: ReadonlyArray<{
  id: OAuthProvider;
  label: string;
  connecting: string;
}> = [
  { id: "google", label: "Google", connecting: "Connecting to Google..." },
  { id: "facebook", label: "Facebook", connecting: "Connecting to Facebook..." },
  { id: "twitter", label: "X", connecting: "Connecting to X..." },
];

/**
 * OAuth buttons (Supabase Auth)
 * ---------------------------------------------------------------------------
 * - Google / Facebook / X (Twitter) ผ่าน `signInWithOAuth`
 * - แสดง loading state ของปุ่มที่กด และ error แบบ user-friendly
 */
export function OAuthButtons() {
  const [loading, setLoading] = useState<OAuthProvider | "">("");
  const [error, setError] = useState("");

  async function handleOAuth(provider: OAuthProvider) {
    try {
      setError("");
      setLoading(provider);

      const { error: oauthError } = await getSupabase().auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (oauthError) throw oauthError;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "OAuth error. Please try again or use email instead.",
      );
      setLoading("");
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      {PROVIDERS.map(({ id, label, connecting }) => (
        <button
          key={id}
          type="button"
          onClick={() => handleOAuth(id)}
          disabled={loading !== ""}
          aria-busy={loading === id}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-iri-line bg-iri-void/50 px-4 py-3 text-sm font-medium text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70 focus-visible:ring-offset-2 focus-visible:ring-offset-iri-panel disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading === id ? connecting : `Continue with ${label}`}
        </button>
      ))}

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}