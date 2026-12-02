"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

/** ปุ่มออกจากระบบ (Supabase) — ธีม Iridescent */
export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={logout}
      className="inline-flex items-center gap-2 rounded-xl border border-iri-line bg-iri-void/60 px-4 py-2 text-sm text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
    >
      <LogOut className="size-4" aria-hidden />
      Sign out
    </button>
  );
}
