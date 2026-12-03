import { InventorySkeleton } from "@/components/inventory/InventorySkeleton";

/** Route-level loading UI (แสดงระหว่างนำทางเข้าหน้า Inventory) */
export default function InventoryLoading() {
  return (
    <main className="flex flex-1 flex-col px-4 pt-6 pb-10 sm:px-6 lg:px-10">
      <InventorySkeleton />
    </main>
  );
}
