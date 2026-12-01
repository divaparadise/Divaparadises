import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { ProfileCard } from "@/components/dashboard/ProfileCard";
import { QuickActions } from "@/components/dashboard/QuickActions";
import {
  RecentActivity,
  type ActivityItem,
} from "@/components/dashboard/RecentActivity";
import { WalletSummary } from "@/components/dashboard/WalletSummary";
import { getSession } from "@/lib/auth/session-server";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Dashboard — DIVAPARADISES",
  description: "Member dashboard ของ Divaparadises",
};

/** ใช้ timezone คงที่ → ผลลัพธ์ไม่ขึ้นกับ TZ ของเครื่อง (กัน hydration mismatch) */
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Bangkok",
});

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // ── Prisma: query เดียว (nested select, ไม่มี N+1) ─────────────────────
  const member = await prisma.member.findUnique({
    where: { id: session.memberId },
    select: {
      id: true,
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
      wallet: {
        select: {
          id: true,
          balance: true,
          currency: true,
          transactions: {
            orderBy: { createdAt: "desc" },
            take: 10,
            select: {
              id: true,
              type: true,
              amount: true,
              description: true,
              createdAt: true,
            },
          },
        },
      },
    },
  });

  if (!member || member.status !== "ACTIVE") {
    redirect("/login");
  }

  const displayName = member.profile?.displayName ?? member.memberCode;
  const wallet = member.wallet;

  const transactions: ActivityItem[] = (wallet?.transactions ?? []).map((item) => ({
    id: item.id,
    type: item.type,
    amount: Number(item.amount),
    description: item.description,
    createdAt: SHORT_DATE_FORMAT.format(item.createdAt),
  }));

  return (
    <DashboardLayout
      header={
        <DashboardHeader displayName={displayName} role={member.role.name} />
      }
    >
      <div className="flex flex-col gap-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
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

          <WalletSummary
            walletId={wallet?.id ?? null}
            balance={wallet ? Number(wallet.balance) : 0}
            currency={wallet?.currency ?? "USD"}
          />
        </div>

        <RecentActivity transactions={transactions} />

        <QuickActions />
      </div>
    </DashboardLayout>
  );
}

function DashboardFallback() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <p className="text-sm text-muted">Loading dashboard…</p>
    </main>
  );
}
