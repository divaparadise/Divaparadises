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
import { ProfileStatsCard } from "@/components/profile/profile-sections";
import { getCreatorProfile } from "@/lib/supabase/profile";
import { getUserRole } from "@/lib/supabase/roles";
import { getCurrentUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Dashboard — DIVAPARADISES",
  description: "User dashboard ของ Divaparadises",
};

/** ใช้ timezone คงที่ → ผลลัพธ์ไม่ขึ้นกับ TZ ของเครื่อง (กัน hydration mismatch) */
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Bangkok",
});

function formatDate(value: string | null | undefined): string | null {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : SHORT_DATE_FORMAT.format(date);
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  // Supabase เป็นตัวหลัก: ตรวจ session จาก cookie ของ request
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
  const joinedAt = formatDate(profile?.createdAt);

  // ยังไม่มี wallet/transaction ใน Supabase → ไม่แสดงยอดปลอม (ส่ง notAvailable ให้ WalletSummary)
  const transactions: ActivityItem[] = [];

  return (
    <DashboardLayout
      isStaff={role.isStaff}
      header={
        <DashboardHeader
          displayName={displayName}
          role={role.label}
          level={role.level}
          isStaff={role.isStaff}
        />
      }
    >
      <div className="flex flex-col gap-6">
        {role.isFallback ? (
          <div
            role="status"
            className="rounded-2xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100"
          >
            ไม่สามารถโหลดสิทธิ์ผู้ใช้ได้ในขณะนี้ — ระบบแสดงสิทธิ์เป็น “User” ชั่วคราว
            กรุณารีเฟรชหน้าอีกครั้ง
          </div>
        ) : null}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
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
            country={profile?.countryName ?? profile?.country ?? null}
            bio={profile?.bio ?? null}
          />

          <div className="flex flex-col gap-6">
            <WalletSummary walletId={null} balance={0} currency="USD" notAvailable />

            <ProfileStatsCard
              level={profile?.level ?? 1}
              exp={profile?.exp ?? 0}
              points={profile?.points ?? 0}
              joinedSince={joinedAt ?? "—"}
            />
          </div>
        </div>

        <RecentActivity transactions={transactions} />

        <QuickActions />
      </div>
    </DashboardLayout>
  );
}

function DashboardFallback() {
  return (
    <main className="flex flex-1 items-center justify-center px-5">
      <p className="text-sm text-muted">Loading dashboard…</p>
    </main>
  );
}