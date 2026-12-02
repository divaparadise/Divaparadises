import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { ProfileCard } from "@/components/dashboard/ProfileCard";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { getCreatorProfile } from "@/lib/supabase/profile";
import { getCurrentUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Profile — DIVAPARADISES",
  description: "จัดการโปรไฟล์สมาชิก Divaparadises",
};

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

  const displayName = profile?.accountName ?? profile?.username ?? user.email ?? "Creator";
  const memberCode = profile?.username ?? `DIVA-${user.id.slice(0, 6).toUpperCase()}`;

  return (
    <DashboardLayout
      activePath="/profile"
      header={<DashboardHeader displayName={displayName} role="MEMBER" />}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <ProfileForm
          initial={{
            displayName: profile?.accountName ?? "",
            avatarUrl: profile?.avatarUrl ?? "",
            bio: profile?.bio ?? "",
            country: profile?.countryName ?? profile?.country ?? "",
          }}
        />

        <ProfileCard
          displayName={displayName}
          memberCode={memberCode}
          email={user.email ?? ""}
          role="MEMBER"
          status="ACTIVE"
          emailVerified={user.emailVerified}
          joinedAt={formatDate(profile?.createdAt) ?? "—"}
          profileUpdatedAt={formatDate(profile?.updatedAt)}
          avatarUrl={profile?.avatarUrl ?? null}
          country={profile?.countryName ?? profile?.country ?? null}
          bio={profile?.bio ?? null}
        />
      </div>
    </DashboardLayout>
  );
}

function ProfileFallback() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <p className="text-sm text-muted">Loading profile…</p>
    </main>
  );
}