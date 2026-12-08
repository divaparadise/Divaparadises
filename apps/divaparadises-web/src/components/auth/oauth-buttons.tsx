"use client";

import { useEffect, useState } from "react";

import { getSupabase } from "@/lib/supabase/client";
import { safeNextPath } from "@/lib/supabase/redirect";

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

type ExternalProviders = Partial<Record<OAuthProvider, boolean>>;

/** ค่าเริ่มต้นก่อนอ่าน settings: เปิดเฉพาะ Google (ปลอดภัยที่สุด) */
const DEFAULT_ENABLED: ExternalProviders = { google: true };

/**
 * OAuth buttons (Supabase Auth)
 * ---------------------------------------------------------------------------
 * - Google / Facebook / X (Twitter) ผ่าน `signInWithOAuth`
 * - อ่าน `/auth/v1/settings` เพื่อรู้ว่า provider ไหน "เปิดใช้งานจริง" ในโปรเจกต์
 *   → ปิดปุ่มที่ยังไม่ตั้งค่า client id/secret (เดิมกดแล้วได้ error)
 * - แสดง loading state ของปุ่มที่กด และ error แบบ user-friendly
 */
export function OAuthButtons() {
  const [loading, setLoading] = useState<OAuthProvider | "">("");
  const [error, setError] = useState("");
  const [enabled, setEnabled] = useState<ExternalProviders>(DEFAULT_ENABLED);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!url || !key) return;

    let cancelled = false;

    fetch(`${url.replace(/\/+$/, "")}/auth/v1/settings`, { headers: { apikey: key } })
      .then((res) => (res.ok ? res.json() : null))
      .then((settings: { external?: ExternalProviders } | null) => {
        if (cancelled || !settings?.external) return;

        setEnabled({
          google: Boolean(settings.external.google),
          facebook: Boolean(settings.external.facebook),
          twitter: Boolean(settings.external.twitter),
        });
      })
      .catch(() => {
        // อ่าน settings ไม่ได้ → ใช้ค่าเริ่มต้น (Google เท่านั้น)
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleOAuth(provider: OAuthProvider) {
    try {
      setError("");
      setLoading(provider);

      const search = new URLSearchParams(window.location.search);
      const next = safeNextPath(search.get("next") ?? search.get("from"), "/dashboard");

      const { error: oauthError } = await getSupabase().auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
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
          disabled={loading !== "" || !enabled[id]}
          aria-busy={loading === id}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-iri-line bg-iri-void/50 px-4 py-3 text-sm font-medium text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70 focus-visible:ring-offset-2 focus-visible:ring-offset-iri-panel disabled:cursor-not-allowed disabled:opacity-50 ${!enabled[id] ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {loading === id
            ? connecting
            : enabled[id]
              ? `Continue with ${label}`
              : `Continue with ${label} · เร็ว ๆ นี้`}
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