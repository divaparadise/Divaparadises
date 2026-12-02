import { createClient } from "@/lib/supabase/server";

export type SupabaseUser = {
  id: string;
  email: string | null;
  emailVerified: boolean;
};

/**
 * อ่านผู้ใช้ปัจจุบันจาก Supabase session (server-side)
 * ---------------------------------------------------------------------------
 * ใช้ `createClient()` จาก `@/lib/supabase/server` ซึ่งอ่าน cookie ของ request
 * แล้วตรวจ token ผ่าน `auth.getUser()` (ยืนยันกับ Supabase Auth จริง)
 */
export async function getCurrentUser(): Promise<SupabaseUser | null> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) return null;

  return {
    id: data.user.id,
    email: data.user.email ?? null,
    emailVerified: Boolean(data.user.email_confirmed_at),
  };
}