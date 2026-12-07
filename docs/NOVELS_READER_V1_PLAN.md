# DIVAPARADISES.COM — NOVELS READER V1 PLAN

> **สถานะ:** 📘 เอกสารวางแผน (Documentation Only — No Implementation)
> **เวอร์ชัน:** 1.0 · **วันที่:** 2026-12-07
> **ขอบเขต:** Reader Experience สำหรับนิยาย (Phase N1)
> **อ้างอิง:** `CREATOR_PLATFORM_MASTER_PLAN.md` §12 · Community Canon · `inventory-item-canon.md` §2
> **เป้าหมาย:** ให้ผู้อ่านค้นหา อ่าน ติดตามความคืบหน้า ได้จริง โดยยังไม่เปิดให้ผู้สร้างภายนอกเขียน

---

## 1) Scope & Non-Goals

**อยู่ในขอบเขต (V1 Reader):** Novel Catalog · Novel Detail · Chapter Reader · Bookmarks (บุ๊กชั้น) · Reading Progress · SEO พื้นฐาน

**ไม่อยู่ในขอบเขต V1 (Future):** Comments / Likes / Reviews · Author Pages สาธารณะ · Premium/Paid chapters (รอ Wallet) · Novel Studio (N2) · Multi-language

**หลักการ:** ข้อมูล V1 มาจาก **Owner สร้างเอง** ยังไม่เปิด Creator Program

---

## 2) Current State (อ้างจาก README + โค้ด)

| ส่วน | สถานะ |
|---|---|
| Route นิยาย | ❌ ยังไม่มี `/novels` (มีแต่ placeholder `/dashboard/novels`) |
| ตาราง `novels` / `chapters` | ❌ ยังไม่มีใน Supabase |
| Storage `novel-covers` | ⏳ ยังไม่มีฟีเจอร์อัปโหลดใช้งาน |
| Asset ปกใน `public/novel-covers/` | ✅ มี 12 ปก (ใช้ 8 ในหน้า home) |
| Auth / Profile | ✅ พร้อม (ใช้อ่าน progress/bookmark) |

---

## 3) Reader Experience Overview

```text
/novels (Catalog)
   ↓ เลือกนิยาย
/novels/[slug] (Detail + TOC)
   ↓ เลือกตอน
/novels/[slug]/[chapterSlug] (Chapter Reader)
   ↓ (อัตโนมัติ) อัปเดต reading progress + bookmark
```

**หลัก UX:** อ่านลื่น · จำตำแหน่งล่าสุด · รองรับมือถือ · โหลดเร็ว (Server Component + static ที่ทำได้)

---

## 4) Novel Catalog

- **การ์ด:** ปก, ชื่อ, ผู้เขียน, สถานะ (ongoing/completed), จำนวนตอน, หมวด/แท็ก, เรตติ้ง (future)
- **ฟิลเตอร์:** หมวด, สถานะ, อัปเดตล่าสุด · **เรียง:** ล่าสุด, ชื่อ A–Z, ยอดนิยม (future)
- **Pagination:** server-side (`range()`), 20–24 ต่อหน้า · **ไม่ใช้ infinite scroll** ใน V1

---

## 5) Novel Detail Page

- ปก · ชื่อ · ผู้เขียน · synopsis · สถานะ · จำนวนตอน · **สารบัญ (TOC)**
- ปุ่ม: เริ่มอ่าน / อ่านต่อ (จาก progress) / เพิ่มในบุ๊กชั้น
- metadata (SEO) + JSON-LD `Book`

---

## 6) Chapter Reader

- เนื้อหา (HTML ที่ sanitize), typography อ่านสบาย, กว้างจำกัด
- นำทาง: ก่อนหน้า / ถัดไป / สารบัญ
- จำ scroll ตำแหน่ง (client) + บันทึก progress (server, debounce)
- ไม่ล็อกอิน → อ่านได้ (public) แต่ไม่บันทึก progress/bookmark

---

## 7) Bookmarks (บุ๊กชั้น)

- ผู้ใช้ที่ล็อกอินเพิ่ม/ลบนิยายในบุ๊กชั้นของตัวเอง · แสดงใน `/dashboard/novels`
- read-own เท่านั้น (RLS)

---

## 8) Reading Progress

- เก็บ `(user_id, novel_id, chapter_id, position, updated_at)` · ใช้แสดง "อ่านต่อ"
- **เขียนผ่าน API/RPC ฝั่ง server** (ไม่ไว้ใจ client) + throttle
- ไม่มี ledger (เป็นสถานะ UI ไม่ใช่ธุรกรรม) แต่ต้อง read-own

---

## 9) Future Features (บันทึกไว้ ไม่ทำใน V1)

| ฟีเจอร์ | เงื่อนไขก่อนทำ |
|---|---|
| Comments | ต้องมี Moderation + Rate limit |
| Likes / Reactions | ต้องมี interaction infra (Community) |
| Reviews / Rating | ต้องมี anti-abuse |
| Author Pages (สาธารณะ) | ต้องมี Creator Program + Moderation |
| Premium chapters | ต้องมี Wallet (Phase 4) |
| Notifications (ตอนใหม่) | ต้องมี notification system |

---

## 10) SEO

- Slug คงที่: `/novels/[slug]`, `/novels/[slug]/[chapter-slug]`
- `<title>`, meta description, Open Graph, canonical
- JSON-LD: `Book` (detail), `Article` (reader)
- `sitemap.xml` รวมนิยาย/ตอนที่ published · draft = noindex
- URL ภาษาไทย/อักขระพิเศษ → slug อังกฤษ/transliterate

---

## 11) Database Design (เสนอ — ยังไม่สร้าง)

```text
novels
  id uuid pk · slug text unique · title text · synopsis text
  author_id uuid → auth.users · cover_url text
  status text (draft|ongoing|completed|archived) · category text
  is_published bool · created_at · updated_at
  CHECK status ในชุดที่กำหนด, slug ~ '^[a-z0-9-]{3,120}$'

chapters
  id uuid pk · novel_id uuid → novels on delete cascade
  slug text · title text · content text (sanitized)
  order_index int · status text (draft|published) · is_free bool default true
  created_at · updated_at · unique (novel_id, slug) · unique (novel_id, order_index)

bookshelf  (read-own)
  user_id uuid · novel_id uuid · created_at · PK (user_id, novel_id)

reading_progress  (read-own)
  user_id uuid · novel_id uuid · chapter_id uuid · position numeric · updated_at
  PK (user_id, novel_id)
```

**RLS (เสนอ)**
- `novels`/`chapters`: SELECT public เฉพาะ published · INSERT/UPDATE เฉพาะ `author_id = auth.uid()` หรือ staff
- `bookshelf`/`reading_progress`: read/write เฉพาะ `user_id = auth.uid()`
- Mutation สำคัญ (publish) ผ่าน RPC/route handler + ตรวจสิทธิ์

**Storage:** bucket `novel-covers` — public read, write เฉพาะเจ้าของ/staff

---

## 12) Roadmap (ย่อย)

| ขั้น | งาน | ผลลัพธ์ |
|---|---|---|
| N1.1 | Migration: `novels`, `chapters` + RLS + seed 2–3 เรื่อง | ข้อมูลตั้งต้น |
| N1.2 | `/novels` Catalog + `/novels/[slug]` Detail | เรียกดูได้ |
| N1.3 | Chapter Reader + TOC + SEO | อ่านได้จริง |
| N1.4 | `bookshelf` + `reading_progress` + "อ่านต่อ" | กลับมาอ่านต่อ |
| N1.5 | QA: responsive, SEO, a11y, build/lint/tsc | ผ่านเกณฑ์ |

> N2 (Studio) / N3 (Author Pages) / N4 (Premium) อยู่นอก V1

---

## 13) Risks

| # | ความเสี่ยง | ระดับ | จัดการ |
|---|---|---|---|
| R1 | ไม่มี `novels/chapters` → ต้อง migration | กลาง | N1.1 + dry run |
| R2 | Sanitize HTML ไม่ดี → XSS | สูง | sanitize server + CSP |
| R3 | Progress เขียนถี่เกิน → โหลด DB | กลาง | throttle/debounce |
| R4 | Slug ซ้ำ/ภาษาไทย | กลาง | normalize + unique |
| R5 | SEO กับ dynamic page | กลาง | metadata + sitemap + noindex draft |
| R6 | เปิด Premium ก่อน Wallet | สูง | บล็อกไว้ |

---

## 14) Recommendation

เริ่ม **N1.1 → N1.5** ตามลำดับ โดย Owner เป็นผู้สร้างเนื้อหาต้นแบบ และ **ยังไม่เปิด Creator Program** จนกว่า Moderation + Rate limit พร้อม (สอดคล้อง Master Plan §23 ลำดับ 2)

---

*เอกสารนี้เป็นแผน (Documentation Only) — ยังไม่มีการแก้ code/SQL/migration/commit/deploy*
