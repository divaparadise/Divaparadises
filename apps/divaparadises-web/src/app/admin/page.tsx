import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { requireStaff } from "@/lib/supabase/guards";
import { getCreatorProfile } from "@/lib/supabase/profile";
import { getUserRole } from "@/lib/supabase/roles";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin — DIVAPARADISES",
  description: "ศูนย์ควบคุมสำหรับ Owner / Super Admin",
};

export const instant = false;

type RoleRow = { code: string; label: string; level: number; is_staff: boolean };
type UserRoleRow = { user_id: string; roles: { code: string; label: string } | null };

async function loadAdminData() {
  const supabase = await createClient();

  const [rolesRes, userRolesRes, itemsRes, profilesRes] = await Promise.all([
    supabase.from("roles").select("code,label,level,is_staff").order("level", { ascending: false }),
    supabase.from("user_roles").select("user_id,roles(code,label)"),
    supabase
      .from("item_definitions")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  const roles = (rolesRes.data ?? []) as RoleRow[];
  const userRoles = (userRolesRes.data ?? []) as unknown as UserRoleRow[];

  const assignmentByRole = new Map<string, number>();
  const uniqueUsers = new Set<string>();

  for (const row of userRoles) {
    uniqueUsers.add(row.user_id);
    const code = row.roles?.code;
    if (code) assignmentByRole.set(code, (assignmentByRole.get(code) ?? 0) + 1);
  }

  return {
    roles,
    rolesError: rolesRes.error?.message ?? null,
    userRolesError: userRolesRes.error?.message ?? null,
    totalAssignments: userRoles.length,
    uniqueUsers: uniqueUsers.size,
    catalogItems: itemsRes.count ?? null,
    profilesCount: profilesRes.count ?? null,
    assignmentByRole,
  };
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  const user = await requireStaff(90);

  const [role, profile, data] = await Promise.all([
    getUserRole(user.id),
    getCreatorProfile(user.id),
    loadAdminData(),
  ]);

  const displayName =
    profile?.displayName ?? profile?.accountName ?? profile?.username ?? user.email ?? "Staff";

  const stats = [
    { label: "Users with roles", value: data.userRolesError ? "—" : String(data.uniqueUsers) },
    { label: "Role assignments", value: data.userRolesError ? "—" : String(data.totalAssignments) },
    { label: "Catalog items", value: data.catalogItems === null ? "—" : String(data.catalogItems) },
    { label: "Profiles", value: data.profilesCount === null ? "—" : String(data.profilesCount) },
  ];

  return (
    <DashboardLayout
      isStaff
      activePath="/admin"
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
        <section
          aria-labelledby="admin-heading"
          className="rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 via-surface/50 to-ink p-6 sm:p-8"
        >
          <p className="text-[10px] uppercase tracking-[0.4em] text-gold">Admin</p>
          <h1 id="admin-heading" className="mt-2 text-xl font-semibold text-paper sm:text-2xl">
            Owner Console
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            ศูนย์ควบคุมสำหรับ Owner / Super Admin (A0 foundation) — หน้านี้เข้าถึงได้เฉพาะ staff
            (ตรวจสิทธิ์ที่ฐานข้อมูล)
          </p>
        </section>

        <section aria-label="Admin statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-surface/40 p-5">
              <p className="text-[10px] uppercase tracking-[0.28em] text-muted">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold text-paper">{stat.value}</p>
            </div>
          ))}
        </section>

        {(data.rolesError || data.userRolesError) && (
          <div
            role="status"
            className="rounded-2xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100"
          >
            บางตัวเลขอ่านไม่ได้: {data.rolesError ?? data.userRolesError}
          </div>
        )}

        <section
          aria-labelledby="roles-heading"
          className="rounded-3xl border border-white/10 bg-surface/40 p-6"
        >
          <h2 id="roles-heading" className="text-sm font-semibold text-paper">
            Roles
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-[0.28em] text-muted">
                  <th className="py-2 pr-4 font-medium">Code</th>
                  <th className="py-2 pr-4 font-medium">Label</th>
                  <th className="py-2 pr-4 font-medium">Level</th>
                  <th className="py-2 pr-4 font-medium">Staff</th>
                  <th className="py-2 font-medium">Assignments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.roles.map((row) => (
                  <tr key={row.code} className="text-paper">
                    <td className="py-2 pr-4 font-mono text-xs text-muted">{row.code}</td>
                    <td className="py-2 pr-4">{row.label}</td>
                    <td className="py-2 pr-4">{row.level}</td>
                    <td className="py-2 pr-4">{row.is_staff ? "yes" : "no"}</td>
                    <td className="py-2">{data.assignmentByRole.get(row.code) ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section
          aria-labelledby="soon-heading"
          className="rounded-3xl border border-white/10 bg-surface/40 p-6"
        >
          <h2 id="soon-heading" className="text-sm font-semibold text-paper">
            กำลังจะเปิดใช้งาน (ถัดไป)
          </h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {[
              "User management (list / search / detail)",
              "Role grant & revoke UI",
              "Admin audit log",
              "Approval queue",
              "Site rules / feature flags",
              "Moderation",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-2.5 text-sm text-muted"
              >
                <span>{item}</span>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em]">
                  Soon
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardLayout>
  );
}

function AdminFallback() {
  return (
    <main className="flex flex-1 items-center justify-center px-5">
      <p className="text-sm text-muted">Loading admin…</p>
    </main>
  );
}
