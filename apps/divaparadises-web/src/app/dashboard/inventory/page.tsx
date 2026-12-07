import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { InventoryBrowser } from "@/components/inventory/InventoryBrowser";
import { InventoryErrorState } from "@/components/inventory/InventoryErrorState";
import { InventorySkeleton } from "@/components/inventory/InventorySkeleton";
import { getInventory } from "@/lib/supabase/inventory";
import { getCreatorProfile } from "@/lib/supabase/profile";
import { getUserRole } from "@/lib/supabase/roles";
import { getCurrentUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Inventory — DIVAPARADISES",
  description: "คลังไอเทมของคุณ — ของขวัญ แบดจ์ ของสะสม และไอเทมทั้งหมด",
};

export default function InventoryPage() {
  return (
    <Suspense fallback={<InventoryFallback />}>
      <InventoryContent />
    </Suspense>
  );
}

async function InventoryContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const [profile, role, inventory] = await Promise.all([
    getCreatorProfile(user.id),
    getUserRole(user.id),
    getInventory(user.id),
  ]);

  const displayName =
    profile?.displayName ??
    profile?.accountName ??
    profile?.username ??
    user.email ??
    "Creator";

  const itemCount = inventory.ok ? inventory.items.length : 0;
  const totalQuantity = inventory.ok
    ? inventory.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <DashboardLayout
      activePath="/dashboard/inventory"
      isStaff={role.isStaff}
      header={<DashboardHeader displayName={displayName} role={role.label} />}
    >
      <div className="flex flex-col gap-6">
        <section
          aria-labelledby="inventory-heading"
          className="rounded-3xl border border-white/10 bg-surface/40 p-5 backdrop-blur sm:p-6"
        >
          <p className="text-[10px] uppercase tracking-[0.4em] text-brand-soft">
            Collection
          </p>
          <h1
            id="inventory-heading"
            className="mt-2 text-xl font-semibold tracking-tight text-paper sm:text-2xl"
          >
            Inventory
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            คลังไอเทมของคุณ — ของขวัญ แบดจ์ ของสะสม และไอเทมทั้งหมดที่คุณได้รับ
          </p>

          {inventory.ok ? (
            <p className="mt-3 text-xs text-muted">
              <span className="text-paper">{itemCount}</span> ชนิด · รวม{" "}
              <span className="text-paper">{totalQuantity}</span> ชิ้น
            </p>
          ) : null}
        </section>

        {inventory.ok ? (
          <InventoryBrowser items={inventory.items} />
        ) : (
          <InventoryErrorState message={inventory.error} />
        )}
      </div>
    </DashboardLayout>
  );
}

function InventoryFallback() {
  return (
    <main className="flex flex-1 flex-col px-4 pt-6 pb-10 sm:px-6 lg:px-10">
      <InventorySkeleton />
    </main>
  );
}
