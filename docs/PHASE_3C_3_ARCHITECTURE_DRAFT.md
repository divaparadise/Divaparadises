# PHASE 3C.3 — Architecture / RPC / Migration Draft

> **สถานะ:** ⏳ DRAFT — ยังไม่ implement · ไม่แตะ DB · ไม่ commit
> **อนุมัติแล้ว:** D3C-1…D3C-9 + A8
> **ขอบเขต:** Use Item · Equip Item · Unequip Item · Action History (3C.6)
> **ไฟล์ SQL:** `docs/sql/20261204-inventory-a8-equip-ledger-up.sql` / `-down.sql`

---

## 1) Architecture Draft

```text
[Client]
InventoryDetailDialog (ปุ่ม Use/Equip/Unequip)
  └─ useInventoryAction()  (hook: pending / error / optimistic)
        └─ POST /api/inventory/use | /api/inventory/equip
              └─ Route Handler (server)
                    ├─ getCurrentUser()           → 401 ถ้าไม่มี session
                    ├─ zod validate body          → 400
                    ├─ supabase.rpc(...)          → RPC (security definer)
                    └─ map error → { ok:false, code, error } + HTTP
        └─ สำเร็จ → optimistic update → router.refresh()
```

**เหตุผลที่เลือก Route Handlers (D3C-4a)**
- ตรงกับ pattern ที่มีอยู่ (`/api/profile`)
- ตรวจสอบ/ทดสอบด้วย curl ได้ · error mapping ชัด
- ไม่ผูกกับ UI state ของ Server Action

---

## 2) RPC Draft (contract)

### 2.1 `inventory_consume` — ใช้แล้ว **(มีอยู่ ไม่แก้)**

| รายการ | ค่า |
|---|---|
| signature | `(p_item_code text, p_qty integer default 1, p_metadata jsonb default '{}')` |
| ผล | quantity − qty (ถ้าเหลือ 0 → ลบแถว) |
| ledger | `delta = -qty`, `reason = 'consume'`, `metadata {source,event,campaign,zone,reason,qty_before,qty_after}` |
| errors | `NOT_AUTHENTICATED` 28000 · `INVALID_QUANTITY` · `UNKNOWN_ITEM` · `ITEM_INACTIVE` · `ITEM_NOT_USABLE` · `ITEM_NOT_OWNED` · `INSUFFICIENT_QUANTITY` (22023) |

### 2.2 `inventory_set_equipped` — **แก้ (A8)**

| รายการ | ค่า |
|---|---|
| signature | `(p_item_code text, p_equipped boolean default true)` — **ไม่เปลี่ยน** |
| ผล | `is_equipped = p_equipped` · auto-unequip หมวดเดียวกัน |
| **ledger ใหม่** | `delta = 0`, `reason = 'equip' \| 'unequip'`, `metadata {source:'user', event:'equip_item'\|'unequip_item', qty_before=qty_after=quantity}` |
| auto-unequip | log เพิ่ม 1 แถว `reason='unequip'`, `metadata.source='system'`, `event='auto_unequip'` |
| idempotent | สถานะเดิม → **ไม่เขียน ledger**, คืนแถวเดิม |
| errors | `NOT_AUTHENTICATED` · `UNKNOWN_ITEM` · `ITEM_INACTIVE` · `ITEM_NOT_OWNED` |

**ไม่รับ `p_metadata` จาก client** (โดยเจตนา) → กันการปลอม `source`/`event`; ค่าที่ระบบเขียนเองอยู่ใน allow-list ของ CHECK อยู่แล้ว

### 2.3 Action History (3C.6 — read-only)

```text
getInventoryHistory(userId, { limit = 20, before?: string })
  → select id, delta, reason, metadata, created_at, item_definitions!inner(code,name,category)
    from inventory_events
    where user_id = userId
    order by created_at desc
    limit …
```
- RLS `inventory_events_read_own` ครอบอยู่แล้ว (ไม่ต้องแก้ DB)
- UI: section “ประวัติ” + “โหลดเพิ่ม” + empty state

---

## 3) API Draft

### 3.1 `POST /api/inventory/use`

```ts
// request
{ itemCode: string, qty?: number }   // qty default 1, 1..99
// success 200
{ ok: true, item: { code, quantity } }
// error
{ ok: false, code: "ITEM_NOT_USABLE", error: "ไอเทมนี้ไม่สามารถใช้ได้" }
```

### 3.2 `POST /api/inventory/equip`

```ts
{ itemCode: string, action: "equip" | "unequip" }
```

### 3.3 Zod schema (D3C-5a)

```ts
const itemCodeSchema = z.string().regex(/^[a-z0-9_]{3,60}$/);
const useSchema = z.object({ itemCode: itemCodeSchema, qty: z.number().int().min(1).max(99).default(1) });
const equipSchema = z.object({ itemCode: itemCodeSchema, action: z.enum(["equip", "unequip"]) });
```

### 3.4 HTTP mapping

| RPC error | HTTP |
|---|---|
| `NOT_AUTHENTICATED` | 401 |
| `FORBIDDEN` | 403 |
| `ITEM_NOT_OWNED` | 404 |
| `INSUFFICIENT_QUANTITY` | 409 |
| `ITEM_NOT_USABLE` / `ITEM_INACTIVE` / `UNKNOWN_ITEM` / `INVALID_QUANTITY` | 400 |
| อื่น ๆ | 500 |

---

## 4) UI Draft

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `InventoryDetailDialog.tsx` | เปิด action จริง · confirm เฉพาะ Use · แสดง pending/success/error (`role="status"` + `aria-live`) |
| `InventoryCard.tsx` | optimistic quantity (ระหว่าง pending) |
| `InventoryBrowser.tsx` | หลังสำเร็จ → `router.refresh()` |
| ใหม่ `hooks/useInventoryAction.ts` | `useTransition` + fetch + error + optimistic |
| ใหม่ `components/inventory/InventoryConfirmDialog.tsx` | ยืนยันการใช้ของ (@base-ui/react/dialog) |
| ใหม่ (3C.6) `components/inventory/InventoryHistory.tsx` | ประวัติ + โหลดเพิ่ม |

**Interaction rules**
- pending → ปุ่ม disabled + spinner (กันดับเบิลคลิก)
- error → แสดงข้อความไทยจาก API + ปุ่มลองใหม่
- สำเร็จ → toast/inline “ใช้ไอเทมแล้ว ×1” หรือ “สวมใส่แล้ว”
- Use เหลือ 0 → modal ปิด + การ์ดหายหลัง refresh

---

## 5) Migration Draft

### 5.1 ลำดับ apply (แนะนำ)
```text
1) pg_dump (backup)
2) dry run A8 (begin → up → tests → rollback)
3) psql --single-transaction -f 20261204-inventory-a8-equip-ledger-up.sql
4) verify (§4 ของ SQL)
5) implement API/UI (3C.4)
6) QA (3C.5) → Action History (3C.6)
```

### 5.2 สิ่งที่ migration แตะ

| รายการ | ค่า |
|---|---|
| ตาราง/คอลัมน์ | ❌ ไม่มี |
| CHECK | ✅ `inventory_events_delta_check` · `inventory_events_reason_check` |
| RPC | ✅ `inventory_set_equipped` (signature เดิม) |
| RLS / grants | ❌ ไม่เปลี่ยน |
| ข้อมูลเดิม | ✅ ไม่ถูกแก้ |
| rollback | `-down.sql` (⚠️ ลบ ledger equip/unequip ก่อนคืน CHECK) |

---

## 6) Files ที่จะสร้าง/แก้ใน 3C.4

**ใหม่ (5)**
```
src/lib/inventory/validation.ts          (zod schemas)
src/app/api/inventory/use/route.ts
src/app/api/inventory/equip/route.ts
src/hooks/useInventoryAction.ts
src/components/inventory/InventoryConfirmDialog.tsx
```
**แก้ (3)**
```
src/components/inventory/InventoryDetailDialog.tsx
src/components/inventory/InventoryCard.tsx
src/components/inventory/InventoryBrowser.tsx
```
**3C.6 (ใหม่ 2)**
```
src/lib/supabase/inventory-history.ts
src/components/inventory/InventoryHistory.tsx
```
