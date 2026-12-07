import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/session";

/**
 * Server guard: ต้องเป็น staff (default level ≥ 90)
 * - ไม่มี session → redirect ไป login
 * - มี session แต่ไม่ถึง level → notFound() (ไม่เผยว่ามีหน้า admin)
 *
 * ตรวจผ่าน DB RPC เท่านั้น (ห้ามใช้ getUserRole ที่ fallback เป็น user ได้)
 */
export async function requireStaff(minLevel = 90) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login?from=/admin");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("has_role_level", { min_level: minLevel });

  if (error || data !== true) {
    notFound();
  }

  return user;
}
