import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { ProfileCard } from "@/components/dashboard/ProfileCard";
import { ProfileForm } from "@/components/profile/ProfileForm";
import {
  ProfileBirthdayPrivacy,
  ProfileCover,
  ProfileIdentity,
  ProfileStatsCard,
} from "@/components/profile/profile-sections";
import { getUserRole } from "@/lib/supabase/roles";
import { getCreatorProfile } from "@/lib/supabase/profile";
import { getCurrentUser } from "@/lib/supabase/session";
export const metadata: Metadata = {
  title: "Profile — DIVAPARADISES",
  description: "จัดการโปรไฟล์สมาชิก Divaparadises",
};

/**
 * ค่าเริ่มต้นของฟิลด์ที่ระบบจัดการ (ตามสเปก Profile System V1)
 * - `public.profiles` ยังไม่มีคอลัมน์ level / exp / points
 * - เมื่อมีคอลัมน์แล้ว ให้อ่านจาก getCreatorProfile แทนค่าคงที่นี้
 */
const DEFAULT_LEVEL = 1;
const DEFAULT_EXP = 0;
const DEFAULT_POINTS = 0;

const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Bangkok",
});

function formatDate(value: string | null | undefined): string | null {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : SHORT_DATE_FORMAT.format(date);
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await getCreatorProfile(user.id);
  const role = await getUserRole(user.id);

  // ลำดับชื่อที่แสดง: display_name → account_name → username → email
  const displayName =
    profile?.displayName ??
    profile?.accountName ??
    profile?.username ??
    user.email ??
    "Creator";
  const userCode = profile?.username ?? `DIVA-${user.id.slice(0, 6).toUpperCase()}`;
  const country = profile?.countryName ?? profile?.country ?? null;
  const joinedAt = formatDate(profile?.createdAt);

  return (
    <DashboardLayout
      activePath="/profile"
      isStaff={role.isStaff}
      header={<DashboardHeader displayName={displayName} role={role.label} />}
    >
      <div className="flex flex-col gap-6">
        <ProfileCover
          displayName={displayName}
          avatarUrl={profile?.avatarUrl ?? null}
          coverUrl={profile?.coverUrl ?? null}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <div className="flex flex-col gap-6">
            <ProfileIdentity
              displayName={displayName}
              username={profile?.username ?? null}
              bio={profile?.bio ?? null}
              country={country}
            />

            <section
              aria-labelledby="profile-edit-heading"
              className="flex flex-col gap-3"
            >
              <h2
                id="profile-edit-heading"
                className="text-[10px] uppercase tracking-[0.28em] text-muted"
              >
                Edit Profile
              </h2>

              <ProfileForm
                userId={user.id}
                initial={{
                  displayName: profile?.displayName ?? profile?.accountName ?? "",
                  avatarUrl: profile?.avatarUrl ?? "",
                  coverUrl: profile?.coverUrl ?? "",
                  bio: profile?.bio ?? "",
                  country: country ?? "",
                }}
              />
            </section>

            <ProfileBirthdayPrivacy />
          </div>

          <div className="flex flex-col gap-6">
            <ProfileCard
              displayName={displayName}
              userCode={userCode}
              email={user.email ?? ""}
              role={role.label}
              status="ACTIVE"
              emailVerified={user.emailVerified}
              joinedAt={joinedAt ?? "—"}
              profileUpdatedAt={formatDate(profile?.updatedAt)}
              avatarUrl={profile?.avatarUrl ?? null}
              country={country}
              bio={profile?.bio ?? null}
            />

            <ProfileStatsCard
              level={profile?.level ?? DEFAULT_LEVEL}
              exp={profile?.exp ?? DEFAULT_EXP}
              points={profile?.points ?? DEFAULT_POINTS}
              joinedSince={joinedAt ?? "—"}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function ProfileFallback() {
  return (
    <main className="flex flex-1 items-center justify-center px-5">
      <p className="text-sm text-muted">Loading profile…</p>
    </main>
  );
}