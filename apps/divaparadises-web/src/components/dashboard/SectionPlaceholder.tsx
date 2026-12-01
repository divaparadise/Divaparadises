import Link from "next/link";
import { redirect } from "next/navigation";
import type { ComponentType, SVGProps } from "react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import {
  BookIcon,
  MusicIcon,
  SettingsIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { getSession } from "@/lib/auth/session-server";
import { prisma } from "@/lib/prisma";

export type SectionKey = "wallet" | "novels" | "music" | "settings";

type SectionMeta = {
  title: string;
  description: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  planned: string[];
};

/** placeholder ของเมนูที่ยังไม่ implement — กัน 404 จาก sidebar / quick actions */
export const SECTION_META: Record<SectionKey, SectionMeta> = {
  wallet: {
    title: "Wallet",
    description:
      "กระเป๋าเงินสมาชิก — ดูยอดคงเหลือและประวัติธุรกรรมแบบละเอียด กำลังอยู่ในขั้นพัฒนา",
    icon: WalletIcon,
    planned: [
      "Full transaction ledger with filters",
      "Deposit / withdraw / transfer flows",
      "Balance history chart",
    ],
  },
  novels: {
    title: "Novel Dashboard",
    description:
      "พื้นที่สำหรับนักเขียน — จัดการนิยาย ฉบับร่าง และสถิติการอ่าน กำลังอยู่ในขั้นพัฒนา",
    icon: BookIcon,
    planned: [
      "Story & chapter editor",
      "Draft / publish workflow",
      "Reader analytics per chapter",
    ],
  },
  music: {
    title: "Music Dashboard",
    description:
      "จัดการเพลงและอัลบั้มของคุณ พร้อมเครื่องมือสร้างงานเพลงด้วย AI กำลังอยู่ในขั้นพัฒนา",
    icon: MusicIcon,
    planned: [
      "Track & album manager",
      "AI music generation",
      "Playlist publishing",
    ],
  },
  settings: {
    title: "Settings",
    description: "ตั้งค่าบัญชี ความปลอดภัย และการแจ้งเตือน กำลังอยู่ในขั้นพัฒนา",
    icon: SettingsIcon,
    planned: [
      "Password & session management",
      "Notification preferences",
      "Account deletion / data export",
    ],
  },
};

type SectionPlaceholderProps = {
  section: SectionKey;
};

/**
 * หน้า placeholder ของเมนูที่ยังไม่ implement
 * - ต้องถูก render ใต้ <Suspense> (อ่าน session จาก cookie)
 * - proxy กันผู้ที่ไม่มี session ไว้ก่อนแล้ว (defense in depth ที่ชั้นนี้อีกครั้ง)
 */
export async function SectionPlaceholder({ section }: SectionPlaceholderProps) {
  const session = await getSession();

  if (!session) {
    redirect(`/login?from=${encodeURIComponent(`/dashboard/${section}`)}`);
  }

  const member = await prisma.member.findUnique({
    where: { id: session.memberId },
    select: {
      memberCode: true,
      status: true,
      role: { select: { name: true } },
      profile: { select: { displayName: true } },
    },
  });

  if (!member || member.status !== "ACTIVE") {
    redirect("/login");
  }

  const meta = SECTION_META[section];
  const Icon = meta.icon;
  const displayName = member.profile?.displayName ?? member.memberCode;

  return (
    <DashboardLayout
      activePath={`/dashboard/${section}`}
      header={
        <DashboardHeader displayName={displayName} role={member.role.name} />
      }
    >
      <section
        aria-labelledby="section-heading"
        className="rounded-3xl border border-white/10 bg-surface/40 p-6 backdrop-blur sm:p-8"
      >
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 text-brand-soft">
            <Icon className="size-6" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.4em] text-brand-soft">
              Coming soon
            </p>
            <h1
              id="section-heading"
              className="mt-2 text-xl font-semibold tracking-tight text-paper sm:text-2xl"
            >
              {meta.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              {meta.description}
            </p>
          </div>
        </div>

        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {meta.planned.map((item) => (
            <li
              key={item}
              className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3 text-sm text-paper"
            >
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-gold via-amber-200 to-gold px-5 py-2.5 text-sm font-medium text-ink transition hover:brightness-105"
          >
            Back to overview
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-paper transition hover:border-brand/50 hover:bg-white/10"
          >
            Edit profile
          </Link>
        </div>
      </section>
    </DashboardLayout>
  );
}

/** fallback ที่ใช้ร่วมกันทุกหน้า placeholder */
export function SectionFallback() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <p className="text-sm text-muted">Loading section…</p>
    </main>
  );
}
