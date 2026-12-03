import type { Metadata } from "next";
import Link from "next/link";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register — DIVAPARADISES",
  description:
    "Create your Divaparadises account — read, listen and create across the universe.",
};

/**
 * Register page (Register only — ไม่มีฟอร์ม Login)
 * Desktop: max-width 600px · Mobile: full width · ไม่มี horizontal scroll
 */
export default function RegisterPage() {
  return (
    <div className="flex flex-1 w-full flex-col bg-iri-void/70 text-iri-ivory">
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold/60"
        >
          <span className="grid size-10 place-items-center rounded-xl border border-iri-gold/40 bg-gradient-to-br from-[#7C3AED]/40 via-[#8B5CF6]/25 to-transparent font-mono text-sm font-semibold text-iri-gold-light">
            D
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-xs font-semibold uppercase tracking-[0.34em] text-white sm:text-sm">
              Divaparadises
            </span>
            <span className="mt-1.5 text-[9px] uppercase tracking-[0.28em] text-iri-mist">
              Creative Universe Platform
            </span>
          </span>
        </Link>

        <RegisterForm />
      </main>
    </div>
  );
}