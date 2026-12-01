import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session-server";
import { validateProfileInput } from "@/lib/profile/validation";
import { prisma } from "@/lib/prisma";

const PROFILE_FIELDS = {
  id: true,
  displayName: true,
  avatarUrl: true,
  bio: true,
  country: true,
  createdAt: true,
  updatedAt: true,
} as const;

/** อ่านโปรไฟล์ของสมาชิกที่ล็อกอินอยู่ (memberId จาก session เท่านั้น) */
export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const profile = await prisma.profile.findUnique({
    where: { memberId: session.memberId },
    select: PROFILE_FIELDS,
  });

  return NextResponse.json({ success: true, profile });
}

/** อัปเดตโปรไฟล์ — ไม่รับ memberId จาก client */
export async function PATCH(request: Request) {
  const session = await getSession();

  if (!session) {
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

  // ใช้เฉพาะฟิลด์ที่อนุญาต — ค่า memberId ที่ client ส่งมาจะถูกเพิกเฉย
  const result = validateProfileInput({
    displayName: body.displayName,
    avatarUrl: body.avatarUrl,
    bio: body.bio,
    country: body.country,
  });

  if (!result.ok) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 400 },
    );
  }

  const { displayName, avatarUrl, bio, country } = result.value;

  const profile = await prisma.profile.upsert({
    where: { memberId: session.memberId },
    update: { displayName, avatarUrl, bio, country },
    create: { memberId: session.memberId, displayName, avatarUrl, bio, country },
    select: PROFILE_FIELDS,
  });

  // audit log — เฉพาะ development (ยังไม่มีตาราง audit)
  if (process.env.NODE_ENV !== "production") {
    console.info("[audit] profile.update", {
      memberId: session.memberId,
      fields: ["displayName", "avatarUrl", "bio", "country"].filter(
        (field) => field in body,
      ),
    });
  }

  return NextResponse.json({ success: true, profile });
}
