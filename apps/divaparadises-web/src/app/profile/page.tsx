import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { ProfileCard } from "@/components/dashboard/ProfileCard";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { getSession } from "@/lib/auth/session-server";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Profile — DIVAPARADISES",
  description: "จัดการโปรไฟล์สมาชิก Divaparadises",
};

const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Bangkok",
});

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // query เดียว — member + role + profile (ไม่มี N+1)
  const member = await prisma.member.findUnique({
    where: { id: session.memberId },
    select: {
      memberCode: true,
      email: true,
      status: true,
      emailVerified: true,
      createdAt: true,
      role: { select: { name: true } },
      profile: {
        select: {
          displayName: true,
          avatarUrl: true,
          bio: true,
          country: true,
          updatedAt: true,
        },
      },
    },
  });

  if (!member || member.status !== "ACTIVE") {
    redirect("/login");
  }

  const displayName = member.profile?.displayName ?? member.memberCode;

  return (
    <DashboardLayout
      activePath="/profile"
      header={
        <DashboardHeader displayName={displayName} role={member.role.name} />
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <ProfileForm
          initial={{
            displayName: member.profile?.displayName ?? "",
            avatarUrl: member.profile?.avatarUrl ?? "",
            bio: member.profile?.bio ?? "",
            country: member.profile?.country ?? "",
          }}
        />

        <ProfileCard
          displayName={displayName}
          memberCode={member.memberCode}
          email={member.email}
          role={member.role.name}
          status={member.status}
          emailVerified={member.emailVerified}
          joinedAt={SHORT_DATE_FORMAT.format(member.createdAt)}
          profileUpdatedAt={
            member.profile ? SHORT_DATE_FORMAT.format(member.profile.updatedAt) : null
          }
          avatarUrl={member.profile?.avatarUrl ?? null}
          country={member.profile?.country ?? null}
          bio={member.profile?.bio ?? null}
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
