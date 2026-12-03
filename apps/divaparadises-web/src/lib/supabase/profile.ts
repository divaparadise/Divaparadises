import { createClient } from "@/lib/supabase/server";

export type CreatorProfile = {
  id: string;
  username: string | null;
  accountName: string | null;
  displayName: string | null;
  avatarInitials: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  bio: string | null;
  phone: string | null;
  gender: string | null;
  country: string | null;
  countryName: string | null;
  level: number;
  exp: number;
  points: number;
  createdAt: string | null;
  updatedAt: string | null;
};

const PROFILE_FIELDS =
  "id, username, account_name, display_name, avatar_initials, avatar_url, cover_url, bio, phone_number, gender, country, country_name, level, exp, points, created_at, updated_at";

type ProfileRow = Record<string, unknown>;

function toProfile(row: ProfileRow): CreatorProfile {
  return {
    id: String(row.id),
    username: (row.username as string | null) ?? null,
    accountName: (row.account_name as string | null) ?? null,
    displayName: (row.display_name as string | null) ?? null,
    avatarInitials: (row.avatar_initials as string | null) ?? null,
    avatarUrl: (row.avatar_url as string | null) ?? null,
    coverUrl: (row.cover_url as string | null) ?? null,
    bio: (row.bio as string | null) ?? null,
    phone: (row.phone_number as string | null) ?? null,
    gender: (row.gender as string | null) ?? null,
    country: (row.country as string | null) ?? null,
    countryName: (row.country_name as string | null) ?? null,
    level: Number(row.level ?? 1),
    exp: Number(row.exp ?? 0),
    points: Number(row.points ?? 0),
    createdAt: (row.created_at as string | null) ?? null,
    updatedAt: (row.updated_at as string | null) ?? null,
  };
}

/** อ่าน creator profile จาก `public.profiles` (RLS: อ่านได้สาธารณะ) */
export async function getCreatorProfile(userId: string): Promise<CreatorProfile | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_FIELDS)
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;

  return toProfile(data as unknown as ProfileRow);
}

export type CreatorProfilePatch = {
  accountName?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  bio?: string | null;
  country?: string | null;
  countryName?: string | null;
};

/** อัปเดต profile ของผู้ใช้ที่ล็อกอินอยู่ (RLS: แก้ได้เฉพาะแถวของตัวเอง) */
export async function updateCreatorProfile(userId: string, patch: CreatorProfilePatch) {
  const supabase = await createClient();

  // หมายเหตุ: ไม่ส่ง updated_at จากแอป
  // - คอลัมน์ updated_at ถูกตัดสิทธิ์ UPDATE (Phase 2A.1 security hardening)
  // - trigger `profiles_touch_updated_at` ตั้งค่าให้อัตโนมัติเมื่อมี UPDATE
  const payload: Record<string, unknown> = {};

  if (patch.accountName !== undefined) {
    // เขียนทั้ง 2 คอลัมน์เพื่อให้ display_name ไม่ค้างค่าเดิม
    // (handle_new_user ยังเซ็ตเฉพาะ account_name — ดู work-log Phase 2B)
    payload.account_name = patch.accountName;
    payload.display_name = patch.accountName;
  }
  if (patch.avatarUrl !== undefined) payload.avatar_url = patch.avatarUrl;
  if (patch.coverUrl !== undefined) payload.cover_url = patch.coverUrl;
  if (patch.bio !== undefined) payload.bio = patch.bio;
  if (patch.country !== undefined) payload.country = patch.country;
  if (patch.countryName !== undefined) payload.country_name = patch.countryName;

  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", userId)
    .select(PROFILE_FIELDS)
    .maybeSingle();

  if (error) throw error;

  return data ? toProfile(data as unknown as ProfileRow) : null;
}