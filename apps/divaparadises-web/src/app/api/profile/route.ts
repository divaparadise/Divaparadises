import { NextResponse } from "next/server";

import { validateProfileInput } from "@/lib/profile/validation";
import { getCreatorProfile, updateCreatorProfile } from "@/lib/supabase/profile";
import { getCurrentUser } from "@/lib/supabase/session";

function toPayload(profile: Awaited<ReturnType<typeof getCreatorProfile>>) {
  if (!profile) return null;

  return {
    displayName: profile.displayName ?? profile.accountName ?? "",
    avatarUrl: profile.avatarUrl ?? "",
    coverUrl: profile.coverUrl ?? "",
    bio: profile.bio ?? "",
    country: profile.countryName ?? profile.country ?? "",
  };
}

/** อ่านโปรไฟล์ของผู้ใช้ที่ล็อกอินอยู่ (จาก Supabase session เท่านั้น) */
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const profile = await getCreatorProfile(user.id);

  return NextResponse.json({ success: true, profile: toPayload(profile) });
}

/** อัปเดตโปรไฟล์ — ไม่รับ userId จาก client */
export async function PATCH(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  let body: Record<string, unknown>;

  try {
    const parsed: unknown = await request.json();

    if (typeof parsed !== "object" || parsed === null) {
      throw new Error("invalid body");
    }

    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  // ใช้เฉพาะฟิลด์ที่อนุญาต — ค่าอื่นที่ client ส่งมาจะถูกเพิกเฉย
  // (userId ใช้บังคับว่า avatar/cover ต้องเป็นไฟล์ของผู้ใช้คนนี้ใน Storage ของโปรเจกต์)
  const result = validateProfileInput(
    {
      displayName: body.displayName,
      avatarUrl: body.avatarUrl,
      coverUrl: body.coverUrl,
      bio: body.bio,
      country: body.country,
    },
    { userId: user.id },
  );

  if (!result.ok) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 400 },
    );
  }

  const { displayName, avatarUrl, coverUrl, bio, country } = result.value;

  try {
    const updated = await updateCreatorProfile(user.id, {
      accountName: displayName,
      avatarUrl,
      coverUrl,
      bio,
      countryName: country || null,
    });

    return NextResponse.json({ success: true, profile: toPayload(updated) });
  } catch {
    return NextResponse.json(
      { success: false, error: "บันทึกโปรไฟล์ไม่สำเร็จ กรุณาลองใหม่" },
      { status: 500 },
    );
  }
}