import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

/**
 * บทบาทของผู้ใช้ (อ่านจาก public.user_roles → public.roles)
 * ---------------------------------------------------------------------------
 * - ใช้ embedded select ผ่าน RLS (ผู้ใช้เห็นแถวของตัวเองอยู่แล้ว)
 * - เลือก role ที่ `level` สูงสุดเมื่อมีหลาย role
 * - ครอบด้วย `cache()` เพื่อ dedupe ภายใน request เดียว (dashboard/profile เรียกครั้งเดียว)
 */

export type UserRole = {
  code: string;
  label: string;
  level: number;
  isStaff: boolean;
  /**
   * true = อ่าน role จาก DB ไม่สำเร็จแล้ว fallback เป็น `user`
   * (แยกจากกรณีผู้ใช้ไม่มีแถว role จริง ๆ) — UI ใช้เตือนได้ ห้ามใช้ตัดสินสิทธิ์
   */
  isFallback: boolean;
};

/** ใช้เมื่ออ่าน role ไม่ได้ (error) — ตั้ง isFallback = true เพื่อให้ UI เตือนได้ */
export const FALLBACK_ROLE: UserRole = {
  code: "user",
  label: "User",
  level: 10,
  isStaff: false,
  isFallback: true,
};

type RoleJoinRow = {
  roles: {
    code: string;
    label: string;
    level: number;
    is_staff: boolean;
  } | null;
};

export const getUserRole = cache(async (userId: string): Promise<UserRole> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("user_roles")
    .select("roles(code,label,level,is_staff)")
    .eq("user_id", userId);

  if (error || !data) return FALLBACK_ROLE;

  const roles = (data as unknown as RoleJoinRow[])
    .map((row) => row.roles)
    .filter((role): role is NonNullable<RoleJoinRow["roles"]> => Boolean(role));

  // ผู้ใช้ไม่มีแถว role จริง ๆ (ไม่ใช่ error) → ยังถือเป็น `user` ปกติ
  if (roles.length === 0) return { ...FALLBACK_ROLE, isFallback: false };

  const top = roles.reduce((best, role) => (role.level > best.level ? role : best));

  return {
    code: top.code,
    label: top.label,
    level: top.level,
    isStaff: top.is_staff,
    isFallback: false,
  };
});
