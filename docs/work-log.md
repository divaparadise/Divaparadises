# WORK LOG — บันทึกการทำงานของ AI Agent

> **กติกาของไฟล์นี้:** **อ่านก่อนเริ่มงานทุกครั้ง** และ **เพิ่มบันทึกใหม่ต่อท้าย (append-only) ทันทีเมื่อจบงาน — ไม่ต้องรอคำสั่ง**
> **ห้ามแก้ไข / ลบ / เขียนทับรายการเดิม** (แม้เพื่อเปลี่ยนสถานะ) · สถานะเริ่มต้น 🧪 · เมื่อผู้ใช้ยืนยันให้ **เพิ่มบันทึกใหม่** ว่า "✅ ยืนยันแล้ว"
> **`README.md` = อ่านอย่างเดียว** — ห้ามบันทึกหรือแก้ไข เว้นแต่ได้รับคำสั่ง **"อนุมัติ"** (ดู [`AI_RULES.md`](../AI_RULES.md) ข้อ 2)
> ประวัติระดับโปรเจกต์ (Changelog/Growth Log) อยู่ใน [`README.md` หัวข้อ 9–10](../README.md) — **อ่านเท่านั้น**

## ป้ายสถานะ

| ป้าย | ความหมาย |
|---|---|
| ✅ | ทดลองใช้งานผ่านแล้ว และผู้ใช้ยืนยัน |
| 🧪 | ทำเสร็จแล้ว รอการทดลองใช้งานจริง |
| ⏳ | วางแผน/เตรียมโครง/พักไว้ |

---

## 🧪 รอการทดลองใช้งาน

### 2026-12-09 — README.md §9/§10 synced + §6 status updated for 2026-12-09 work

- **ประเภท:** เอกสาร (README.md) — ไม่มี code/DB/migration change
- **สถานะ:** 🧪 tsc/lint/build ผ่าน (exit 0)
- **สิ่งที่ทำ:**
  - **§6) สถานะปัจจุบัน:** แถว **Novel system** → migration N1.9G APPLIED + verified 2026-12-09 · seed 3/6 แล้ว · Home ใช้ `getPublishedNovels()` จริง + Navbar dropdown Reader/Writer; แถว **Admin / Owner** → A0 implemented + verified (guard + no-store + production test)
  - **§9) Version history:** เพิ่ม 3 รายการใหม่ 2026-12-09 (Navbar/Home/Writer Studio · A0 Admin foundation · N1.9G migration applied + seed) ก่อนรายการ 2026-12-08 เดิม
  - **§10) Growth Log:** เพิ่ม 3 แถวใหม่ (N1.9 migration + seed · A0 Admin · Navbar/Home/Writer Studio) ป้าย 🧪
- **ผลทดสอบ (รันจริง):** `npm run lint` = 0 · `npx tsc --noEmit` = 0 · `npm run build` = 0 (Compiled successfully)

---

### 2026-12-09 — N1.9G Novels migration APPLIED + verified

- **ประเภท:** DB apply (อนุมัติแล้ว) + เอกสาร
- **สถานะ:** 🧪 applied — รอผู้ใช้ยืนยันผลรวม
- **Pre-apply backup:** `backups/n1_apply_pre_20261208-042641.sql` (51.1 KB, gitignored)
- **Down test:** ✅ up → down → rollback (exit 0)
- **Apply:** ✅ `psql --single-transaction -f up.sql` (exit 0)
- **Post-verify P1–P7:** 4 tables · 8 policies · grants ถูก · RLS true · rows 0 · roles(3)/user_roles(4)/profiles(2)/auth(2) ไม่เปลี่ยน · anon read 0 แถวไม่ error
- **Package:** up commit `488bce6` · up sha256 `E663A3DA…` · down sha256 `251A68AE…`
- **ไฟล์:** สร้าง `docs/NOVELS_READER_N1_9G_APPLY_RECORD.md`
- **ถัดไป:** สร้าง bucket `novel-covers` (แยกขั้น) → N1.10 Reader UI · พิจารณา W2 (updated_at trigger)
- **ไม่ deploy เพิ่ม**

### 2026-12-09 — A0 Admin foundation implemented (guard + /admin overview + staff nav)

- **ประเภท:** code (feat) + verification — ไม่มี DB/migration
- **สถานะ:** 🧪 ผ่าน tsc/lint/build + ทดสอบ production
- **Commits:** `66ea0c2 feat(admin): add staff-guarded admin overview and nav` · `18bee61 fix(admin): guard /admin in proxy and disable caching`
- **ไฟล์:** `src/app/admin/page.tsx` (ใหม่) · `src/lib/supabase/guards.ts` (ใหม่) · `DashboardLayout` (เมนู Admin + isStaff) · `dashboard/profile/inventory/SectionPlaceholder` (ส่ง isStaff) · `src/proxy.ts` (guard `/admin` + no-store)
- **ผลทดสอบ production:**
  - anon `/admin` → **307 → /auth/login?from=/admin** ✅
  - Owner `/admin` → **200** · `Owner Console` + เมนู Admin (ทั้ง /admin และ /dashboard) · `Cache-Control: private, no-store` ✅
  - USER `/admin` → ไม่มี OwnerConsole/AdminNav (ไม่ leak data) · no-store ✅ (หมายเหตุ: status 200 จาก streaming notFound)
- **ค้าง/ปรับปรุงได้:** non-staff ได้ 200 (streaming) ไม่ใช่ 404 — ปลอดภัยแต่ควรทำ HTTP-level 404/redirect ในอนาคต · ยังไม่มี user management/audit (A1/A2)

### 2026-12-09 — Backup essential docs to GitHub (025f3ed)

- **ประเภท:** เอกสาร/backup — ไม่ apply/ไม่ DB change
- **สถานะ:** ✅ commit + (push) 
- **Commit:** `025f3ed chore(backup): add essential canon/roadmap docs and SQL drafts` (13 ไฟล์)
- **รวม:** WORLD FOUNDATION V1/MAP, WORLD FOUNDATION DESIGN, COMMUNITY CANON/CREATOR CANON, Database Schema (Canon), MASTER RULE, PHASE_3C_ACTIONS/3C_1/3C_3(draft/test), A8 equip-ledger up/down
- **ยกเว้น:** assets 8 ไฟล์ (ไม่ถูกอ้างในโค้ด ~2.3MB) · `.mcp.json` (โครงสร้างผิด/ซ้ำ `.vscode/mcp.json`) · optional docs (MASTER STYLE, Phase 2D.2)
- **หมายเหตุ:** `Database Schema (Canon).md` ยังมี header "PHASE 3C.0" ต้องแก้เป็น 3D ภายหลัง
- **ค้าง:** ยังไม่ apply migration · ไม่ deploy

### 2026-12-09 — N1.9F Pre-apply verification (NOT READY: backup unverified)

- **ประเภท:** เอกสาร (analysis) — ไม่ apply/ไม่ SQL/ไม่ DB change
- **สถานะ:** 🧪 draft
- **Commit N1.9E (รอบนี้):** `d89dd31 docs(novels): add N1.9E apply readiness review`
- **สร้าง:** `docs/NOVELS_READER_N1_9F_PRE_APPLY_VERIFICATION.md`
- **Freeze:** HEAD `d89dd31` · up/down commit `488bce6` · up sha256 `E663A3DA…` · down sha256 `251A68AE…`
- **Direct connection:** TCP IPv6 True · psql transaction พิสูจน์แล้ว (N1.9D)
- **down.sql:** static PASS (policy→tables, FK order, idempotent) · ยังไม่ execute
- **Backup/PITR:** Management API ตอบ **403** → ยืนยันไม่ได้ ต้องตรวจ Dashboard
- **Readiness:** NOT READY TO APPLY (blocker: backup/PITR) — เมื่อยืนยันแล้วจึง READY
- **ค้าง:** ยังไม่ apply · bucket ยังไม่สร้าง · ยังไม่ commit (doc+work-log) · ไม่ push/deploy

### 2026-12-09 — N1.9E Apply readiness review (READY conditional)

- **ประเภท:** เอกสาร (analysis) — ไม่ apply/ไม่ SQL/ไม่ DB change
- **สถานะ:** 🧪 draft
- **Commit N1.9D (รอบนี้):** `db1c477 docs(novels): record N1.9D dry run verification results`
- **สร้าง:** `docs/NOVELS_READER_N1_9E_APPLY_READINESS_REVIEW.md`
- **ตรวจ:** backup/PITR · rollback readiness · direct URL (IPv6) · execution sequence · failure recovery · storage dependency · post-apply verification (P1–P7)
- **Readiness:** READY TO APPLY (conditional) — ต้องอนุมัติชัดเจน + ยืนยัน backup/PITR + แนะนำทดสอบ down.sql ก่อน
- **ค้าง:** ยังไม่ apply · bucket ยังไม่สร้าง · ยังไม่ commit (review+work-log) · ไม่ push/deploy

### 2026-12-09 — N1.9D Dry run executed (transaction + rollback) — PASS

- **ประเภท:** DB dry run (ไม่มี apply) — รันบน Supabase direct (IPv6 5432) ด้วย psql, transaction เดียว + ROLLBACK
- **สถานะ:** ✅ dry run PASS · rollback สมบูรณ์
- **Commit N1.9C (รอบนี้):** `7d77965 docs(novels): finalize dry-run readiness checklist`
- **ผล:** V1 tables 4 · V2 11 indexes · V3 23 constraints · V4 **8 policies** · V5 grants ok · V6 RLS true
- **Negative tests:** NT1 PASS (anon no error) · NT2 PASS (non-staff blocked) · NT3 PASS (draft hidden) · NT4 PASS (cross-user denied)
- **Rollback:** to_regclass null ทั้ง 4 (ตรวจซ้ำ connection ใหม่) · leftover policies = 0
- **หมายเหตุ:** V4 checklist คาด 6 → จริง 8 (จาก policy split)
- **ไฟล์:** สร้าง `docs/NOVELS_READER_N1_9D_DRY_RUN_RESULTS.md`
- **ค้าง:** ยังไม่ apply · ไม่สร้าง bucket · ยังไม่ commit ผล dry run/work-log · ไม่ push/deploy

### 2026-12-09 — N1.9C Dry run approval preparation (final checklist)

- **ประเภท:** เอกสาร (checklist) — ไม่ execute dry run/ไม่ apply/ไม่มี DB change
- **สถานะ:** 🧪 draft
- **Commit N1.9B (รอบนี้):** `488bce6 docs(novels): revise migration policies and dry-run readiness`
- **สร้าง:** `docs/NOVELS_READER_N1_9C_DRY_RUN_CHECKLIST.md`
- **เนื้อหา:** preconditions · V1–V6 verification · **NT1 anon-no-error** · **NT2 non-staff-cannot-write** · **NT3 draft-hidden-from-anon** · **NT4 bookshelf-cross-user-denied** · rollback · failure handling
- **Readiness:** READY FOR DRY RUN (pending approval) — ยังไม่ execute
- **ค้าง:** ยังไม่ commit (checklist + work-log) · ไม่ push/deploy

### 2026-12-09 — N1.9B Policy revision (B1/B2/W1) — draft revised, not executed

- **ประเภท:** เอกสาร/SQL draft revision — ไม่ execute/ไม่ dry run/ไม่ apply/ไม่ commit
- **สถานะ:** 🧪 draft
- **Commit N1.9A (รอบนี้):** `faaf357 docs(novels): add N1.9A migration safety review`
- **แก้ draft:** `docs/sql/20261209-novels-n1-up.sql`
  - B1: แยก policy anon/authenticated (anon ไม่เรียก `has_role_level`)
  - B2: write = staff only (`novels_write_staff`, `chapters_write_staff`)
  - down.sql: drop ชื่อใหม่ + legacy
- **W1:** ยืนยัน `storage.foldername(name)[2]` (path `covers/{uid}/...`) + แก้ snippet ใน N1.9 review
- **สร้าง:** `docs/NOVELS_READER_N1_9B_POLICY_REVISION_REVIEW.md` (old/new/risk reduction)
- **Readiness:** READY FOR DRY RUN (pending approval) — เพิ่ม negative tests anon-no-error + non-staff-cannot-write
- **ค้าง:** ยังไม่ commit N1.9B/draft/SQL/work-log · ไม่ push/deploy

### 2026-12-09 — N1.9A Migration safety review (NOT READY: 2 blockers)

- **ประเภท:** เอกสาร (analysis) — ไม่ apply/ไม่รัน dry run/ไม่แก้ SQL/ไม่ commit
- **สถานะ:** 🧪 draft
- **Commit N1.9 (รอบนี้):** `3251a6a docs(novels): complete N1.9 migration draft and dry-run planning`
- **สิ่งที่ทำ:** สร้าง `docs/NOVELS_READER_N1_9A_SAFETY_REVIEW.md`
- **🔴 B1:** anon policy เรียก `has_role_level` แต่ anon ไม่มี EXECUTE (revoke ใน roles 2B) → public read อาจ error
- **🔴 B2:** write policy เปิดให้ authenticated ทุกคน publish novel/chapter → ควร staff-only ใน N1 (ข้าม Creator Program)
- **🟡 W:** storage path index `[1]`→`[2]` · no updated_at trigger · published/status ไม่ผูกกัน · author_id โผล่ให้ anon · `create table if not exists` drift · unique order reorder · content ไม่ validate ที่ DB
- **Readiness:** NOT READY — ต้องแก้ B1/B2 + เพิ่ม negative tests ก่อน dry run
- **ค้าง:** ยังไม่ commit (safety review + work-log) · ไม่ push/deploy

### 2026-12-09 — N1.9 Migration draft + dry run planning (no apply)

- **ประเภท:** เอกสาร/SQL draft — ไม่ apply/ไม่สร้างตาราง/bucket/ไม่รัน dry run/ไม่ commit
- **สถานะ:** 🧪 draft รออนุมัติ
- **Artifacts:** `docs/sql/20261209-novels-n1-up.sql` · `docs/sql/20261209-novels-n1-down.sql` · `docs/NOVELS_READER_N1_9_MIGRATION_DRAFT_REVIEW.md`
- **เนื้อหา:** 4 ตาราง (novels/chapters/bookshelf/reading_progress) + constraints/indexes/RLS/grants · storage bucket แยกขั้น
- **Dry run/rollback:** transaction + rollback plan + negative RLS tests + failure recovery
- **Readiness:** READY FOR DRY RUN (pending approval) — ยังไม่ execute
- **ค้าง:** ห้าม apply จนอนุมัติ + backup + direct URL · bucket ยังไม่สร้าง · ยังไม่ commit

### 2026-12-08 — N1.8 Content Engine Foundation implemented (validator + renderer + tests)

- **ประเภท:** code (content engine เท่านั้น) — ไม่มี DB/SQL/migration/UI
- **สถานะ:** 🧪 tsc/lint/build/tests ผ่าน
- **สิ่งที่ทำ:** สร้าง `src/lib/content/**`
  - `types.ts` · `limits.ts` · `url.ts` · `version.ts`
  - `validate/{errors,normalize,schema,validate,safe}.ts` (zod whitelist + limits + assertSafe)
  - `render/{toc.ts, rich-text.tsx}` (RSC, semantic HTML, TOC, img policy, no dangerouslySetInnerHTML)
  - `fixtures/{valid,invalid,upgrade,edge}.ts`
  - `__tests__/{validate,security,upgrade,render}.test.(ts|tsx)`
  - `package.json` เพิ่ม `test:content` (node --import tsx --test)
- **ผลทดสอบ (รันจริง):**
  - `npx tsc --noEmit` → 0
  - `npm run lint` → 0
  - `npm run build` → 0
  - `npm run test:content` → **21/21 pass**
- **ค้าง:** DB/table/bucket/route/UI ยังไม่ทำ (N1.9+) · ยังไม่ push/deploy

### 2026-12-08 — N1.8 Content Engine Foundation implementation plan (planning)

- **ประเภท:** เอกสาร (planning) — ไม่เขียนโค้ด/ไม่ติดตั้ง dependency/ไม่ SQL/ไม่ migration
- **สถานะ:** 🧪 draft
- **Commit แล้ว (รอบนี้):** `d3a11d0 docs(content-engine): approve Tiptap and content engine architecture v1`
- **สิ่งที่ทำ:** สร้าง `docs/CONTENT_ENGINE_FOUNDATION_IMPLEMENTATION_PLAN.md` (folder structure · shared package · validator/renderer plan · fixtures · tests · acceptance)
- **แผน:** app-internal `src/lib/content` (pure core + react render subpath) · zod validator · RSC renderer (no dangerouslySetInnerHTML) · fixtures valid/invalid/upgrade/edge · tests `node --test`+tsx (ไม่เพิ่ม dependency)
- **BLOCKER:** ยังไม่มี test runner · ต้อง freeze schema v1 · ต้องอนุมัติแนวทาง test ก่อน implement
- **ค้าง:** ยังไม่ commit (เอกสาร N1.8 + work-log) · ไม่ push/deploy

### 2026-12-08 — N1.7 Content Engine planning + Tiptap approval

- **ประเภท:** เอกสาร (planning/decision) — ไม่เขียนโค้ด/ไม่ SQL/ไม่ migration/ไม่ dry run/ไม่ UI (ยกเว้น commit N1.6)
- **สถานะ:** 🧪 draft
- **Commit แล้ว (รอบนี้):** `9146451 docs(novels): add N1.6 implementation readiness review`
- **สิ่งที่ทำ:** สร้าง `docs/CONTENT_ENGINE_ARCHITECTURE_V1.md` (architecture · Tiptap strategy · validator plan · renderer plan · roadmap) + บันทึก decision T1 ใน `CANON_DECISIONS.md`
- **Decision:** ✅ **Tiptap = official Rich Text Editor** (ProseMirror JSON, client-only, no raw HTML/MDX)
- **Roadmap:** N1.8 engine library → N1.9 migration draft+dry run+bucket → N1.10 Reader UI → N1.11 Studio → Future (Articles/Tarot/Dev/Community)
- **ค้าง:** ยังไม่ commit เอกสาร N1.7 + CANON_DECISIONS/work-log · ไม่ push/deploy

### 2026-12-08 — N1.6 Implementation readiness review (PARTIALLY READY)

- **ประเภท:** เอกสาร (review) — ไม่เขียนโค้ด/ไม่สร้าง migration/ไม่ SQL/ไม่ commit
- **สถานะ:** 🧪 draft
- **สิ่งที่ทำ:** สร้าง `docs/NOVELS_READER_N1_6_IMPLEMENTATION_READINESS.md` (Database/RLS/Storage/SEO/Reader/Future)
- **ผล:** **PARTIALLY READY** — design/architecture ✅ · DB/RLS ยัง draft · Storage/bucket ❌ · Validator/Renderer ❌ · Routes/UI ❌ · Future ✅
- **BLOCKER:** ไม่มี tables/bucket/validator/renderer/routes
- **ขั้นถัดไป:** อนุมัติ Tiptap → implement validator+renderer → migration draft+dry run → apply → bucket → UI
- **ค้าง:** ยังไม่ commit · ไม่ push/deploy

### 2026-12-08 — N1.5 Validator + Renderer specification

- **ประเภท:** เอกสาร (specification) — ไม่เขียนโค้ด/ไม่สร้าง migration/ไม่ SQL/ไม่ commit
- **สถานะ:** 🧪 draft รออนุมัติ
- **สิ่งที่ทำ:** สร้าง `docs/NOVELS_READER_N1_5_VALIDATOR_RENDERER_SPEC.md` (Zod validation · paste sanitization · allowed/unknown nodes & marks · version upgrade · renderer RSC · SEO · image · a11y · Studio)
- **ผล:** validate 2 ชั้น (write reject / render drop) · whitelist immutable · `content_version` + upgrade chain · renderer ไม่ใช้ raw HTML · TOC/JSON-LD/next-image/alt
- **ค้าง:** ต้องอนุมัติ dependency (Tiptap) + implement validator/renderer ก่อน content E2E · ยังไม่ commit · ไม่ push/deploy

### 2026-12-08 — N1.4 Migration design revision (Rich Text JSON)

- **ประเภท:** เอกสาร (design revision) — ไม่ apply SQL/ไม่สร้างตาราง/ไม่สร้าง migration file/ไม่ commit
- **สถานะ:** 🧪 draft รออนุมัติ
- **สิ่งที่ทำ:** อัปเดต `N1.1` (chapters.content → `jsonb` doc-only · +`content_version` · +`content_html` optional · +checks) และสร้าง `docs/NOVELS_READER_N1_4_MIGRATION_REVISION.md` (schema final · impact · dry run readiness)
- **ผล:** `novels`/`bookshelf`/`reading_progress` ไม่เปลี่ยน · RLS/index/storage/SEO ไม่กระทบ · GIN index = อนาคต
- **Dry run:** DB-level พร้อมเมื่ออนุมัติ migration draft · Content E2E ต้องรอ validator (zod) + renderer (RSC)
- **ค้าง:** ยังไม่ apply/สร้าง migration file · ยังไม่ commit · ไม่ push/deploy

### 2026-12-08 — N1.3 Rich Text schema design (Tiptap-compatible JSON)

- **ประเภท:** เอกสาร (design) — ไม่แก้โค้ด/ไม่ SQL/ไม่สร้างตาราง/ไม่ commit
- **สถานะ:** 🧪 draft รออนุมัติ
- **สิ่งที่ทำ:** สร้าง `docs/NOVELS_READER_N1_3_RICH_TEXT_SCHEMA_DESIGN.md` (JSON structure · allowed/forbidden nodes · versioning · validation · renderer · SEO · Tiptap · Studio · proposals)
- **ผล:** wrapper `{v,doc}` · whitelist nodes/marks · zod validate (write+render) · server render semantic HTML · forbidden MDX/raw HTML · TOC จาก heading
- **Impact:** N1.1 `chapters.content` ควรเปลี่ยน `text`→`jsonb` (+optional `content_version`) — **ยังไม่แก้/ไม่ apply**
- **ค้าง:** ต้องอนุมัติ dependency (Tiptap) + renderer/sanitizer ก่อน implement · ยังไม่ commit

### 2026-12-08 — N1.2 Novel content format review (decision: Rich Text JSON)

- **ประเภท:** เอกสาร (review/decision) — ไม่แก้โค้ด/ไม่ SQL/ไม่ migration/ไม่ commit
- **สถานะ:** 🧪 draft รออนุมัติ
- **สิ่งที่ทำ:** สร้าง `docs/NOVELS_READER_N1_2_CONTENT_FORMAT_REVIEW.md` เปรียบเทียบ Markdown / MDX / Rich Text / HTML
- **ผลตัดสิน:** **Rich Text (structured JSON)** เก็บ `jsonb` · render server-side ผ่าน whitelist schema · ห้าม MDX/raw HTML สำหรับ content
- **Impact:** แนะนำเปลี่ยน `chapters.content` (N1.1) จาก `text` → `jsonb` (+ optional `content_html` cache) — **ยังไม่แก้/ไม่ apply**
- **ค้าง:** ยังไม่ commit · ต้องอนุมัติ dependency (เช่น Tiptap) + renderer/schema ก่อน implement

### 2026-12-08 — N1.1 Novels Reader migration design (design only, no apply)

- **ประเภท:** เอกสาร (design) — ไม่ apply SQL / ไม่สร้างตาราง/bucket / ไม่ commit
- **สถานะ:** 🧪 draft รออนุมัติ
- **สิ่งที่ทำ:** สร้าง `docs/NOVELS_READER_N1_1_MIGRATION_DESIGN.md` (Schema · RLS · Storage · Migration up/down · Dry Run · MVP · Future · Risks)
- **ขอบเขตตาราง:** `novels` · `chapters` · `bookshelf` · `reading_progress`
- **ค้าง:** ยังไม่ apply / ไม่สร้าง tables/bucket · **ยังไม่ commit** (ตามคำสั่ง) · ต้องเลือก sanitizer + อนุมัติ migration ก่อน apply

### 2026-12-08 — Owner verification documented (docs/OWNER_ACCOUNT_REFERENCE.md)

- **ประเภท:** เอกสาร (reference only) — ไม่แตะ code/SQL/migration/DB
- **สถานะ:** 🧪 ทำเสร็จ
- **สิ่งที่ทำ:** สร้าง `docs/OWNER_ACCOUNT_REFERENCE.md` — UID `9b7ccf7d…` · username `Sonyaz_Grace` · account `Divaparadise` · roles owner(100)+super_admin(90)+user(10) · verification notes · historical note (uuid เก่า defunct)
- **ผลตรวจ:** Top label = Owner (level 100) · production project = otexdelnzlfzaqvjnbkt (ตรง .env) · ไม่พบบัญชีซ้ำ
- **ตามคำสั่ง:** ไม่สร้าง/ไม่ apply owner bootstrap SQL ใหม่
- **ค้าง:** ยังไม่ commit · ไม่ push/deploy

### 2026-12-08 — Grant Owner + Super Admin to re-created account (divaparadises@gmail.com)

- **ประเภท:** ข้อมูล (Supabase `public.user_roles`) — data-only ไม่แตะ schema/RLS
- **สถานะ:** 🧪 ทำแล้ว (ยืนยันจาก DB)
- **สาเหตุ:** บัญชีถูกสร้างใหม่ด้วย user_id ใหม่ — owner bootstrap เดิมผูกกับ uuid เก่า `2ba3f244-301a-468e-b09a-e47181cd2d68` ที่ไม่มีแล้ว → role แสดงเป็น `User`
- **สิ่งที่ทำ:** เพิ่ม role `owner` (100) + `super_admin` (90) ให้ `divaparadises@gmail.com`
  - user_id ใหม่: `9b7ccf7d-d8ef-4230-8164-1bf2b1fbb172`
  - วิธี: service-role insert ลง `public.user_roles` (on-conflict ignore) — เทียบเท่า owner-bootstrap
- **ผลตรวจ (อ่านจาก DB):** HAS user(10) · owner(100) · super_admin(90) · TOP_LEVEL=100 → is_owner=true
- **ไฟล์:** ไม่แก้ไฟล์โค้ด/SQL — บันทึกใน work-log เท่านั้น
- **ค้าง:** ยังไม่ commit (ตามกฎ Git) · ไม่ push/deploy · `docs/sql/20261203-owner-bootstrap.sql` ยังอ้าง uuid เก่า (historical)

### 2026-12-08 — Canon C3–C6 decisions (Role / Creator / Studio)

- **ประเภท:** เอกสาร/Canon (decisions) — ไม่แตะ code/SQL
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยัน
- **สิ่งที่ทำ**
  - **C3 Role Hierarchy** = Tier(`roles`) + Track(`creator_tracks`); Reader=capability; Creator Pro/Partner = reputation label
  - **C4 Creator criteria v1** = email ยืนยัน + manual approve + Verified Creator (อายุ ≥30 วัน & published ≥1, override ได้ช่วง pilot)
  - **C5 Role count** = Supabase `roles` เป็น SoT เดียว; local `role_definitions` (11) = dev-only/deprecated สำหรับ authz
  - **C6 Studio** = V1 same-origin `/studio`; subdomain deferred
  - สร้าง `docs/ROLE_AND_CREATOR_CANON_V1.md`; อัปเดต `CANON_DECISIONS.md` (§2B + §6), `AI_AGENT_RULES.md`, Canon V1.2 §28
- **ไฟล์:** เพิ่ม `docs/ROLE_AND_CREATOR_CANON_V1.md`; แก้ `docs/CANON_DECISIONS.md`, `AI_AGENT_RULES.md`, `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md`, `docs/work-log.md`
- **ค้าง:** ไม่มี DDL ในรอบนี้ (`creator_tracks`/seed tier = proposal รอ migration) · ไม่ push/deploy

### 2026-12-08 — Analytics commit (a50d7b8) + Planning docs review (docs commit = still pending)

- **ประเภท:** commit (analytics) + review เอกสาร (ยังไม่ commit docs)
- **สถานะ:** 🧪 analytics commit แล้ว · docs รอ review/อนุมัติ
- **สิ่งที่ทำ**
  - Phase 1: commit `feat(analytics): integrate vercel analytics` → **a50d7b8** (3 ไฟล์: `layout.tsx`, `package.json`, `package-lock.json`)
  - แก้ tracked lockfile (`apps/divaparadises-web/package-lock.json`) ให้มี `@vercel/analytics@2.0.1` (เดิม CI `npm ci` จะไม่ sync)
  - ตรวจ sync ด้วย Node: package.json 23 deps = lock root 23 deps, ไม่มี missing/extra/mismatch, analytics entry = true
  - Phase 2–6: review เอกสาร canon/planning (ไม่แก้ไฟล์ ไม่ commit) — ดูรายงานในแชท
- **ไฟล์ที่ commit:** `apps/divaparadises-web/src/app/layout.tsx`, `package.json`, `package-lock.json`
- **ผลทดสอบ:** `npm ls @vercel/analytics` = 2.0.1 · Node sync check ผ่าน · `npm ci --dry-run` ใช้ flag ไม่ได้ (usage error, ไม่มีการเปลี่ยนแปลง)
- **ค้าง:** docs commit (CANON_DECISIONS, V1_2, Master/Novels/Profile, V1_1 banner, AI_AGENT_RULES, inventory-item-canon, work-log) **ยังไม่ commit** · C3–C6 · A8 · ไม่ push/deploy

### 2026-12-07 — Canon V1.2 (re-issue) — รวม C1/C2 เป็น Canon ทางการ + deprecate V1.1

- **ประเภท:** เอกสาร/Canon (re-issue) — ไม่แตะโค้ด/SQL
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยัน
- **สิ่งที่ทำ**
  - สร้าง `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md` (copy จาก V1.1 แล้วแก้เฉพาะที่กระทบ):
    - Header → V1.2 · Supersedes V1.1 · Last Updated 2026-12-07
    - §18 Save System → Server-Authoritative (Supabase SoT; localStorage = UI cache)
    - §19 Save Protection + §20 Import/Export → จำกัด UI prefs; ห้าม export/import world assets/currency
    - §24 Roadmap → 3C Inventory Actions / 3D World Foundation (Housing รวมเข้า 3D)
    - §27 Official Status → V1.2 · Ready For 3C Inventory Actions, 3D World Foundation
    - §28 Amendments & Version History (ใหม่)
  - เพิ่มแบนเนอร์ SUPERSEDED ที่หัว V1.1 (ชี้ไป V1.2)
  - อัปเดต `docs/CANON_DECISIONS.md` §4 (checklist → ดำเนินการแล้ว) และ `AI_AGENT_RULES.md` (ระบุ V1.2 เป็น Canon ทางการ)
- **ไฟล์ที่เพิ่ม/แก้:** เพิ่ม `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md`; แก้ `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` (banner), `docs/CANON_DECISIONS.md`, `AI_AGENT_RULES.md`
- **ผลทดสอบ:** ตรวจ canonical sections (§18–§20, §24, §27, §28) + ไม่มี marker ค้าง (Documentation Only)
- **ค้าง:** ยังไม่ commit/push/deploy · C3–C6 ค้าง · `Database Schema (Canon).md` §0 ยังไม่เปลี่ยนหัวข้อ (รออนุมัติ)

### 2026-12-07 — Canon Decisions v1.2 (C1 Phase · C2 World Save) + Master Plan/Novels/Profile docs + Dashboard update

- **ประเภท:** เอกสาร/กติกา (Canon) + แก้ UI Dashboard — ไม่แตะ SQL/schema/auth
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยัน
- **สิ่งที่ทำ**
  - ตัดสิน **C1 (Phase numbering):** 3A Inventory Foundation · 3B Inventory UI · **3C Inventory Actions** · **3D World Foundation** · Phase 4 Wallet · Phase 5 Marketplace (Supersedes Canon V1.1 §24 และ "PHASE 3C.0")
  - ตัดสิน **C2 (World save):** Server-Authoritative (Supabase) เป็น SoT · `localStorage` = UI cache เท่านั้น (Supersedes Canon V1.1 §18–§20)
  - สร้างเอกสาร: `docs/CANON_DECISIONS.md`, `docs/CREATOR_PLATFORM_MASTER_PLAN.md` (324 บรรทัด), `docs/NOVELS_READER_V1_PLAN.md` (177), `docs/PROFILE_V2_PLAN.md` (170)
  - อัปเดต `AI_AGENT_RULES.md` — เพิ่มหัวข้อ "CANON AUTHORITY — ฉบับใหม่ (Decisions v1.2)"
  - Dashboard `/dashboard`: ป้าย role จัดสี Owner(gold)/Super Admin · แบนเนอร์เตือน role fallback · Wallet แสดง "ยังไม่เปิดใช้งาน" แทน $0.00 · QuickActions "Edit Profile" เป็น New
- **ไฟล์ที่เพิ่ม/แก้**
  - เพิ่ม: `docs/CANON_DECISIONS.md`, `docs/CREATOR_PLATFORM_MASTER_PLAN.md`, `docs/NOVELS_READER_V1_PLAN.md`, `docs/PROFILE_V2_PLAN.md`
  - แก้: `AI_AGENT_RULES.md`, `src/lib/supabase/roles.ts`, `src/app/dashboard/page.tsx`, `src/components/dashboard/{DashboardHeader,WalletSummary,QuickActions}.tsx`
  - ไม่แก้: schema/RLS/RPC/SQL/migration/auth
- **ผลทดสอบ (รันจริง):** `tsc --noEmit` PASS (exit 0) · `eslint` PASS · `npm run lint` PASS · `npm run build` PASS (BUILD_EXIT=0)
- **ค้าง / ความเสี่ยง:** งานทั้งหมดยัง **ไม่ commit/push/deploy** · C3 Role hierarchy · C4 Creator criteria · C5 Role count · C6 Studio subdomain ยังไม่ตัดสิน · A8 (equip ledger) ยังเป็น DRAFT

### 2026-12-03 — ปรับกติกา: work-log เป็น append-only · README รอคำสั่ง "อนุมัติ"

- **ประเภท:** แก้ (เอกสาร/กติกา) — ไม่แตะโค้ด
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยัน
- **สิ่งที่เปลี่ยน**
  - `docs/work-log.md` = **อ่าน + เพิ่มบันทึกเท่านั้น (append-only)** — agent เพิ่มรายการใหม่ได้เองทันทีเมื่อจบงาน แต่ **ห้ามแก้ไข/ลบ/เขียนทับรายการเดิม แม้เพื่อเปลี่ยนสถานะ**
  - `README.md` = **อ่านอย่างเดียว** — ห้ามบันทึก/แก้ไข/เพิ่ม จะทำได้เมื่อผู้ใช้สั่ง **"อนุมัติ"** เท่านั้น
  - เมื่อผู้ใช้ยืนยัน → **เพิ่มบันทึกใหม่** ว่า "✅ ยืนยันแล้ว" (ไม่แก้รายการเดิม)
- **ไฟล์ที่แก้**
  - `AI_RULES.md` — ข้อ 2 (README = อ่านอย่างเดียว + คำสั่ง "อนุมัติ"), ข้อ 6 (append-only), ข้อ 7 (✅ เมื่อได้รับอนุมัติ) + ตาราง `Work Log Protocol` (อนุญาต/ห้าม)
  - `AI_AGENT_RULES.md` — bullet ระหว่าง/หลังทำงาน: README อ่านอย่างเดียว · work-log append-only
  - `docs/dev-workflow.md` — ขั้น 6 Log และขั้น 7 Commit/PR
  - `docs/work-log.md` — หัวไฟล์ระบุกติกาใหม่
- **ไม่แก้:** `README.md` (diff ยังเป็น +282/−52 เท่าเดิม)
- **ผลทดสอบ (รันจริง)**
  - code fence สมดุลทุกไฟล์: `AI_RULES.md` 4 · `AI_AGENT_RULES.md` 0 · `docs/dev-workflow.md` 10 · `docs/work-log.md` 2 · `PROJECT_CANON.md` 0 · `docs/README.md` 0
  - secret scan 6 ไฟล์ → `secret_hits=0`
  - `git status` (เอกสาร) → `M AI_AGENT_RULES.md` · `M docs/README.md` · `M docs/dev-workflow.md` · `?? AI_RULES.md` · `?? PROJECT_CANON.md` · `?? docs/work-log.md`
- **ค้าง:** รอผู้ใช้ยืนยันกติกา → เพิ่มบันทึกใหม่ "✅ ยืนยันแล้ว" (ไม่แก้รายการนี้)

### 2026-12-03 — ปรับกติกา: `work-log.md` บันทึกอัตโนมัติ + ต้องอ่านก่อนเริ่มงาน

- **ประเภท:** แก้ (เอกสาร/กติกา) — ไม่แตะโค้ด
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยัน
- **สิ่งที่เปลี่ยน:** `docs/work-log.md` เป็น **ข้อยกเว้นเดียว** ที่ agent อ่านก่อนเริ่มงานและเขียนบันทึกได้เองทันทีเมื่อจบงาน โดยไม่ต้องรอคำสั่ง — ส่วน `README.md` ยังคง **ห้ามแก้จนกว่าผู้ใช้จะสั่ง**
- **ไฟล์ที่แก้**
  - `AI_RULES.md` — ข้อ 6 ระบุ "ทันทีโดยไม่ต้องรอคำสั่ง" + เพิ่มหัวข้อ `Work Log Protocol` (อ่านก่อน/บันทึกทันที/เลื่อน ✅ เมื่อยืนยัน)
  - `AI_AGENT_RULES.md` — bullet "ระหว่างและหลังทำงาน" ระบุอ่านก่อนเริ่มงาน + บันทึกทันที
  - `docs/dev-workflow.md` (ขั้น 6 Log) — ระบุอ่านก่อนเริ่มงาน + บันทึกทันที
  - `docs/work-log.md` — หัวไฟล์ระบุกติกาใหม่
- **ไม่แก้:** `README.md`
- **ผลทดสอบ (รันจริง)**
  - code fence สมดุลทุกไฟล์: `AI_RULES.md` 4 · `AI_AGENT_RULES.md` 0 · `docs/dev-workflow.md` 10 · `docs/work-log.md` 2
  - secret scan 4 ไฟล์ → `secret_hits=0`
  - `git status` (เฉพาะเอกสาร) → `M AI_AGENT_RULES.md` · `M docs/README.md` · `M docs/dev-workflow.md` · `?? AI_RULES.md` · `?? PROJECT_CANON.md` · `?? docs/work-log.md` (README ไม่ถูกแก้ในรอบนี้)
- **ค้าง:** รอผู้ใช้ยืนยัน → เลื่อนเป็น ✅

### 2026-12-03 — วางกติกาการทำงานของ AI Agent (AI_RULES · PROJECT_CANON · WORK LOG)

- **ประเภท:** เพิ่ม (เอกสาร/กติกา) — ไม่แตะโค้ดแอป
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยันใช้งานจริง
- **ไฟล์ที่เพิ่ม**
  - `AI_RULES.md` — กติกา 7 ข้อ (อ่าน README อย่างเดียว · ห้ามแก้ README · ห้ามเพิ่มไอเดีย · ห้าม Git อัตโนมัติ · ทำตามแผน · บันทึก work-log · เลื่อน ✅ เมื่อยืนยัน)
  - `PROJECT_CANON.md` — ข้อกำหนดกลาง (อ้างอิงแหล่งจริง ไม่คัดลอกซ้ำ)
  - `docs/work-log.md` — ไฟล์นี้
- **ไฟล์ที่แก้**
  - `AI_AGENT_RULES.md` — แก้รายการอ้างอิงที่ไม่มีอยู่จริง (`PROJECT_CANON.md`, `AI_RULES.md` ตอนนี้มีแล้ว) และเพิ่มลำดับการอ่าน + กติกาการบันทึก
  - `docs/dev-workflow.md` — หัวข้อ 7 เพิ่มขั้น "อ่าน README" และ "บันทึก work-log"
  - `docs/README.md` — เพิ่มลิงก์เอกสารใหม่
- **ไม่แก้:** `README.md` (ตามคำสั่ง — เก็บไว้ตามที่แก้แล้ว)
- **ผลทดสอบ (รันจริง)**
  - ตรวจลิงก์ไฟล์ที่อ้างถึง 11 ไฟล์ → มีอยู่จริงครบทุกไฟล์ (`README.md` · `AI_RULES.md` · `AI_AGENT_RULES.md` · `PROJECT_CANON.md` · `PROJECT_ENVIRONMENT_RULES.md` · `docs/dev-workflow.md` · `docs/work-log.md` · `docs/README.md` · `docs/supabase-audit.md` · `apps/divaparadises-web/AGENTS.md` · `.agents/skills/prompt/CLINE_MASTER.md`)
  - code fence ในไฟล์ใหม่/ไฟล์แก้: `AI_RULES.md` 4 (สมดุล) · `docs/work-log.md` 2 (สมดุล) · `PROJECT_CANON.md` 0 · `AI_AGENT_RULES.md` 0
  - secret scan 6 ไฟล์ → `secret_hits=0`
  - `git status` → เอกสารเท่านั้น: `M AI_AGENT_RULES.md` · `M docs/README.md` · `M docs/dev-workflow.md` · `?? AI_RULES.md` · `?? PROJECT_CANON.md` · `?? docs/work-log.md` (README ไม่ถูกแก้ในรอบนี้)
- **ค้าง:** รอผู้ใช้ตรวจทานถ้อยคำกติกาและยืนยัน → เลื่อนเป็น ✅

### 2026-12-03 — Footer ระดับแพลตฟอร์ม (`<Footer />` + `<PlatformFooter />` + ปีอัตโนมัติ)

- **ประเภท:** เพิ่ม/แก้ (โค้ด)
- **สถานะ:** 🧪 ทำเสร็จและทดสอบ dev แล้ว แต่ **ยังไม่ผ่าน quality gate เต็ม** (`npm run build` ติด `Conflicting route and page at /auth/login` จากงาน auth refactor ที่ยังไม่ commit)
- **ไฟล์ที่เพิ่ม:** `src/components/layout/footer.tsx` · `src/components/layout/platform-footer.tsx` · `src/components/ui/copyright-year.tsx`
- **ไฟล์ที่แก้:** `src/app/layout.tsx` · `src/app/page.tsx` · `src/components/layout/legal-page.tsx` · `src/components/auth/auth-shell.tsx` · `src/components/dashboard/DashboardLayout.tsx` · `src/components/dashboard/SectionPlaceholder.tsx` · `src/app/{dashboard,profile,notes,protected}/page.tsx` · `src/app/auth/{login,error,forgot-password,update-password,register}/…` · `src/lib/site-content.ts` · `src/types/site.ts`
- **ไฟล์ที่ลบ:** `src/components/layout/site-footer.tsx` (รวมเข้าแม่แบบ)
- **ผลทดสอบ (รันจริง)**
  - `tsc --noEmit` → 0 · `eslint src` → 0
  - dev server: 10 หน้า → 200 ทุกหน้า และ `<footer>` = 1 ต่อหน้า (variant/tone ตรงตาม `platformFooterRules`)
  - dashboard/profile 6 route → 307 (redirect ตอนไม่ล็อกอิน) ไม่มี 500
  - ตรรกะปี: วันนี้ → 2026 · วันที่ปี 2027 → 2027
- **ค้าง:** `npm run build` ยังติด route conflict (`/auth/login` มีทั้ง `route.ts` และ `page.tsx`) → ต้องแก้ก่อนจึงจะเลื่อนเป็น ✅

### 2026-12-03 — ปรับโครงสร้าง README (ป้ายสถานะ · ผัง · Roadmap · Growth Log)

- **ประเภท:** แก้เอกสาร
- **สถานะ:** 🧪 ทำเสร็จ (ผู้ใช้สั่งให้เก็บไว้ตามที่แก้แล้ว)
- **ขอบเขต:** หัวข้อ 0 (สัญลักษณ์สถานะ/กติกา) · หัวข้อ 1 ผังโครงสร้าง · 2.0 Stack + สถานะ · 2.2 Assets + สถานะ · 4 คำสั่ง · 5 Verification · 6.0–6.2 สถานะ/Roadmap/ข้อจำกัด · 9 Changelog `2026-12-03` · 10 Growth Log
- **ผลทดสอบ:** `##` 11 หัวข้อ (0–10) · code fence 68 (สมดุล) · secret scan ไม่พบค่าจริง (พบเฉพาะ placeholder `<APP_PASSWORD>`) · ลิงก์ `docs/*.md` มีจริงทั้ง 3 ลิงก์
- **ค้าง:** มีข้อความใน README หัวข้อ 0 ที่ขัดกับกฎใหม่ ("บันทึกทันที") — **ไม่แก้ตามคำสั่ง** รอผู้ใช้พิจารณาเอง

### 2026-12-03 — Profile Page: เปลี่ยนป้าย role เป็น Account + เพิ่มส่วนที่ขาด (Cover/Username/Birthday/Privacy/Stats)

- **ประเภท:** เพิ่ม/แก้ (โค้ด UI) — ไม่แตะฐานข้อมูล / RLS / Storage / auth
- **สถานะ:** 🧪 ทำเสร็จและทดสอบผ่าน quality gate แล้ว รอผู้ใช้ยืนยัน
- **สิ่งที่เปลี่ยน**
  - ป้าย role บน UI เปลี่ยนจาก `"MEMBER"` → **`Account`** ผ่านค่าคงที่ใหม่ `ACCOUNT_ROLE_LABEL` ใน `src/lib/site-content.ts` (แหล่งเดียว)
  - หน้า `/profile` เพิ่มส่วนที่ยังไม่มี: Cover + Avatar, Display Name, Username (`@handle`), Country, Bio, Birthday, Privacy Settings และการ์ด Account Stats (Level / EXP / Points / Member Since)
  - หน้า `/profile` ยังคงฟอร์มแก้ไขเดิม (`ProfileForm` + `PATCH /api/profile`) และ `ProfileCard` เดิมไว้
- **ไฟล์ที่เพิ่ม:** `src/components/profile/profile-sections.tsx` (`ProfileCover` · `ProfileIdentity` · `ProfileBirthdayPrivacy` · `ProfileStatsCard` — presentational ล้วน ไม่มี hook)
- **ไฟล์ที่แก้:** `src/app/profile/page.tsx` · `src/app/dashboard/page.tsx` · `src/components/dashboard/SectionPlaceholder.tsx` · `src/lib/site-content.ts`
- **ไม่แก้:** `ProfileCard.tsx` / `DashboardHeader.tsx` / `DashboardLayout.tsx` (ใช้ร่วมกับ dashboard) · `ProfileForm.tsx` · `README.md` · `.env*` · Supabase schema/RLS/Storage
- **ข้อจำกัดที่ทราบ:** `cover_url`, `date_of_birth`, `date_of_birth_visibility`, `level`, `exp`, `points` **ยังไม่มีคอลัมน์ใน `public.profiles`** → แสดงสถานะ "ยังไม่เปิดใช้งาน"/ค่าเริ่มต้น (Level 1 · EXP 0 · Points 0) และปุ่ม Privacy เป็น `disabled` ไม่ใช้ข้อมูลจำลอง
- **ผลทดสอบ (รันจริง)**
  - `npx eslint src/app/profile src/components/profile src/app/dashboard/page.tsx src/components/dashboard/SectionPlaceholder.tsx src/lib/site-content.ts` → `ESLINT_EXIT=0`
  - `npx tsc --noEmit` → `TSC_EXIT=0`
  - `npm run build` (พัก `src/app/auth/login/route.ts` ชั่วคราวเพราะ conflict เดิม) → `BUILD_EXIT=0` · `/profile` และ `/dashboard` ขึ้นใน route table (Partial Prerender) · คืนไฟล์แล้ว `RESTORED=True` · ไม่มี `.checkbak` ค้าง
  - runtime `npm run start -p 3300` → `SERVER_UP=True` · `/profile` → **307** · `/dashboard` → **307** (ผู้ใช้ยังไม่ล็อกอิน)
  - `git status` → 4 ไฟล์แก้ + 1 ไฟล์ใหม่ (`profile-sections.tsx`)
- **ค้าง / ความเสี่ยง**
  - `npm run build` บน working tree ปัจจุบันยังติด `Conflicting route and page at /auth/login` (ปัญหาก่อนหน้า ไม่เกี่ยวกับงานนี้) → ต้องแก้ในงาน auth refactor ก่อน `npm run verify` จึงจะผ่าน
  - ยังไม่ได้เห็นผลเรนเดอร์จริงตอนล็อกอิน (ไม่มีบัญชีทดสอบในรอบนี้) — ต้องยืนยันด้วยตาบนเบราว์เซอร์
  - ป้าย `Member Area` (sidebar) และหัวข้อ `Member Code` ใน `ProfileCard` ยังใช้คำว่า Member ตามเดิม (คนละเรื่องกับ role)

### 2026-12-03 — Terminology refactor: Member → Account / User (UI + Prisma + DB local)

- **ประเภท:** แก้ (โค้ด + ฐานข้อมูล dev) — ไม่แตะ Business Logic / Routing / Authentication Flow
- **สถานะ:** 🧪 ทำเสร็จและทดสอบผ่าน quality gate + migration จริงแล้ว รอผู้ใช้ยืนยัน
- **บริบท:** คำว่า Member/Members มาจากแผน MESy.com ซึ่งเป็นคนละโปรเจกต์ — DIVAPARADISES ใช้ Account (Authentication Identity) / User (Platform User) / Profile (Public Information)
- **Database (PostgreSQL local — dev):** `members` → `accounts` · `member_code` → `user_code` · `wallets.member_id` / `profiles.member_id` → `account_id` · enum `MemberStatus` → `AccountStatus` · role `MEMBER` → `USER` (id เดิม) · เปลี่ยนชื่อ constraint/index ที่มีคำว่า member ทั้งหมด
  - backup ก่อนรัน: `backups/pre-rename-20261203-194237.dump` (18,521 bytes, pg_dump -F c)
  - migration ใหม่: `prisma/migrations/20261203195000_rename_member_to_account/{migration.sql,down.sql}` (ไม่แก้ migration เดิม 9 ไฟล์)
  - ข้อมูลยังครบ: accounts=2 · profiles=2 · wallets=2 · transactions=1
- **Prisma:** `schema.prisma` → `model Account` (`@@map("accounts")`) · `userCode @map("user_code")` · `accountId @map("account_id")` · `enum AccountStatus` · `seed.ts` → seed `ADMIN`/`MODERATOR`/`USER`, `seedAccount`, `DEMO.userCode`
- **UI / Props / Variables:**
  - `memberCode` → `userCode` (`dashboard/page.tsx`, `profile/page.tsx`, `ProfileCard.tsx`)
  - `memberSince` → `joinedSince` (`profile-sections.tsx`, `profile/page.tsx`)
  - labels: `Member Code` → `User Code` · `Member Since` → `Joined DIVAPARADISES` · `Member Area` → `User Area` · `Member dashboard` → `User dashboard` · สถิติหน้าแรก `Members` → `Users` (id `members` → `users`) · hero copy "memberships" → "subscriptions"
- **Supabase (ตรวจด้วย SQL read-only):** public tables = `notes`, `profiles` — ไม่มี member ใน table/column/type/function/trigger/policy (เหลือเฉพาะ `pg_auth_members` ซึ่งเป็นของ PostgreSQL เอง) · RLS เปิดทั้ง 2 ตาราง
- **เอกสาร:** `docs/auth-testing.md` (SQL `FROM members` → `accounts`, `demoMember` → `demoAccount`) · `docs/prisma-setup.md` (seed `USER`) · `README.md` เฉพาะส่วนสถานะปัจจุบัน (Models/Seed/db:seed) — **ไม่แก้ changelog ย้อนหลัง**
- **ไม่แก้:** `docs/supabase-audit.md` (ประวัติ + role จริง `member_admin`/`mesy_member` ของ Supabase เก่า) · `docs/archive/*` · migration เดิม 9 ไฟล์ · `.agents/skills/*` (ตัวอย่างจาก skill ภายนอก)
- **ผลทดสอบ (รันจริง)**
  - `prisma validate` → valid · `prisma migrate deploy` → applied `20261203195000_rename_member_to_account` · `prisma migrate status` → 10 migrations, **up to date**
  - `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` → `-- This is an empty migration.` (DB ตรงกับ schema, exit 0)
  - `prisma db seed` รัน 2 ครั้ง → idempotent (`✔ Account: demo@… (DEMO-0001) updated`, role `USER`, ไม่เกิดข้อมูลซ้ำ)
  - `npx tsc --noEmit` → 0 · `npx eslint src` → 0
  - `npm run build` (พัก `auth/login/route.ts` ชั่วคราว) → `BUILD_EXIT=0` · คืนไฟล์แล้ว `RESTORED=True` · ไม่มี `.checkbak`
  - runtime `npm start -p 3300` → `/` 200 · `/notes` 200 · `/profile` 307 · `/dashboard` 307
  - scan `src` (ไม่รวม generated) → **0 รายการ** ที่มีคำว่า member/citizen/queue follower
- **ค้าง / ความเสี่ยง**
  - `npm run build` บน working tree ยังติด `Conflicting route and page at /auth/login` (ปัญหาเดิม ไม่เกี่ยวกับงานนี้)
  - README ส่วน changelog (วันที่ 2026-12-01/02) ยังมีคำว่า `MEMBER`/`members` ตามประวัติ — ไม่แก้เพราะเป็นการบันทึกเหตุการณ์จริง ต้องมีคำสั่ง "อนุมัติ" แยกหากต้องการ
  - 🔒 ระหว่างทำ audit มีรหัสผ่าน DB ของ Supabase หลุดใน log ของ node 1 ครั้ง (จากการ parse URL ผิด) → แนะนำ rotate รหัสผ่าน Supabase หาก transcript นี้ถูกแชร์
  - rollback: รัน `prisma/migrations/20261203195000_rename_member_to_account/down.sql` หรือ restore จาก `backups/pre-rename-*.dump`

### 2026-12-03 — แก้ Build Error: route/page ชนกันที่ `/auth/login` (+ คืน redirect `/login`, `/register`)

- **ประเภท:** แก้ (routing bug) — ไม่แตะ Business Logic / Auth Flow / ฐานข้อมูล
- **สถานะ:** 🧪 ทำเสร็จและทดสอบผ่าน (`npm run build` ผ่านเป็นครั้งแรกบน working tree นี้)
- **สาเหตุ**
  - `src/app/auth/login/route.ts` เป็น **redirect วนกลับไปที่ `/auth/login` ตัวเอง** (ถูกวางผิดระดับโฟลเดอร์) และชนกับ `src/app/auth/login/page.tsx` → Next 16 ขึ้น `Conflicting route and page at /auth/login`
  - `src/app/login/route.ts` (ทางลัด `/login` → `/auth/login`) ถูกลบไปจาก working tree ทำให้ `redirect("/login")` ใน dashboard/profile/SectionPlaceholder ชี้ไป 404
- **การแก้**
  - **ลบ** `src/app/auth/login/route.ts` (ไฟล์ที่ชน + เป็น redirect วนตัวเอง)
  - **คืนไฟล์** `src/app/login/route.ts` จาก HEAD (`/login` → 307 `/auth/login` คง query `from`/`next`/`email`)
  - **เพิ่ม** `src/app/register/route.ts` (`/register` → 307 `/auth/register`) เพราะหน้า `/register` เดิมถูกลบแต่ยังถูกอ้างจาก `site-content` (Register / Join Now), `login-form`, `support`, `legal-page` → ก่อนหน้านี้กดแล้ว 404
  - ล้าง `.next` (build artifact) 1 ครั้ง เพราะ `.next/dev/types/validator.ts` ค้างการอ้าง `auth/login/route.js` ที่ถูกลบ (TS2307)
- **ไฟล์ที่แก้:** `src/app/login/route.ts` (คืนจาก HEAD) · `src/app/register/route.ts` (ใหม่)
- **ไฟล์ที่ลบ:** `src/app/auth/login/route.ts`
- **ผลทดสอบ (รันจริง)**
  - `npm run build` → **`BUILD_EXIT=0`** · 26 routes · `/login` และ `/register` ปรากฏเป็น ƒ (Dynamic)
  - `npx tsc --noEmit` → 0 · `npx eslint src` → 0
  - runtime `npm start -p 3304`: `/` **200** · `/login` **307 → /auth/login** · `/login?from=%2Fdashboard` **307 → /auth/login?from=%2Fdashboard** · `/register` **307 → /auth/register** · `/auth/login` **200**
  - runtime ก่อนหน้า (`-p 3302`): `/auth/register` 200 · `/dashboard` 307 · `/profile` 307 · `/notes` 200
- **หมายเหตุ:** `.next` ถูกล้างและ build ใหม่ (gitignored) · ไม่มีไฟล์ชั่วคราวค้างใน `backups/` (เหลือเฉพาะ `pre-rename-*.dump`)
- **ค้าง:** ไม่มี — `npm run verify` ควรผ่านแล้ว (db:validate · lint · build · tsc) แต่ยังไม่ได้รันคำสั่งรวมในรอบนี้

### 2026-12-03 — ตรวจ + แก้ระบบ Auth ให้เชื่อมต่อได้สมบูรณ์ (Supabase Auth ↔ App)

- **ประเภท:** ตรวจระบบ + แก้ (auth UX/flow) — ไม่แตะ Business Logic / Routing หลัก / Database Structure
- **สถานะ:** 🧪 ตรวจครบ + แก้จุดพัง 4 จุด + ทดสอบ E2E จริงแล้ว รอผู้ใช้ยืนยัน
- **ผลตรวจฝั่ง Supabase (read-only)**
  - `external.email = true` · `external.google = true` · `disable_signup = false` · **`mailer_autoconfirm = false`** (ต้องยืนยันอีเมลก่อนล็อกอิน)
  - Google OAuth พร้อมใช้งานจริง: `GET /auth/v1/authorize?provider=google` → **302 → accounts.google.com** (client_id + redirect_uri = `…supabase.co/auth/v1/callback`)
  - RLS `profiles`: `profiles public read` (SELECT anon+authenticated) · `profiles self update` (UPDATE เฉพาะ `auth.uid() = id`)
  - Trigger `on_auth_user_created → public.handle_new_user` มีอยู่ และ insert profile พร้อม fallback + `on conflict (id) do nothing`
  - ฟังก์ชัน: `handle_new_user` · `check_username_available` · `touch_profiles_updated_at`
  - ข้อมูล: `auth.users = 3` · `public.profiles = 3` (ตรงกัน → trigger ทำงานทุกครั้ง)
  - env ของแอปครบ: `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (โปรเจกต์ `otexdelnzlfzaqvjnbkt`)
- **บั๊กที่พบและแก้แล้ว**
  1. **หลังสมัครสำเร็จไปหน้า 404** — `register-form.tsx` push `/register/success` แต่หน้าย้ายไป `/auth/register/success` แล้ว → แก้ path + รองรับกรณี `data.session` (ถ้าเปิด autoconfirm → ไป `/dashboard` ทันที)
  2. **Login error เป็นภาษาอังกฤษดิบ** (เช่น `Email not confirmed`) → เพิ่ม `mapLoginError()` แปลงเป็นไทย + แสดงลิงก์ "ส่งอีเมลยืนยันอีกครั้ง" → `/auth/register/success?email=…`
  3. **ปุ่ม OAuth ที่ยังไม่เปิดใช้งาน** (Facebook/X ปิดใน Supabase) กดแล้วได้ error → `oauth-buttons.tsx` อ่าน `/auth/v1/settings` แล้วปิดปุ่มอัตโนมัติ (แสดง "· เร็ว ๆ นี้") — Google ยังใช้งานได้
  4. **หน้า success ไม่ส่งอีเมลต่อไปหน้า login** → ปุ่ม "ไปหน้าเข้าสู่ระบบ" พา `?email=` ไปเติมให้อัตโนมัติ
- **ไฟล์ที่แก้:** `src/components/auth/register-form.tsx` · `src/components/auth/login-form.tsx` · `src/components/auth/oauth-buttons.tsx` · `src/components/auth/sign-up-success-content.tsx`
- **ผลทดสอบ (รันจริง)**
  - **E2E auth (สร้างผู้ใช้ชั่วคราว → ลบทิ้ง):** admin create **200** → trigger สร้าง profile **200** (`username`/`account_name` ถูกต้อง) → `signInWithPassword` **200 + access_token** → PATCH `profiles` ด้วย token ผู้ใช้ (RLS self update) **200 (bio อัปเดตจริง)** → cleanup DELETE user **200** / profile **200** → ตรวจซ้ำ `users=3 · profiles=3 · smoke=0`
  - runtime `/auth/register/success?email=…` **200** · `/auth/login?email=…` **200** · `/auth/register` **200** · `/auth/forgot-password` **200** · `/auth/error` **200**
  - `npm run verify` → **VERIFY_EXIT=0** (db:validate · lint · build · tsc)
- **ต้องตั้งค่าใน Supabase Dashboard (ทำให้อัตโนมัติไม่ได้ — Management API ตอบ 403)**
  1. **Authentication → URL Configuration**: Site URL = `http://localhost:3000` (dev) / โดเมนจริง (prod) · Redirect URLs = `…/auth/callback`, `…/auth/confirm`, `…/auth/update-password`
  2. **Custom SMTP** (จำเป็นเพราะ `mailer_autoconfirm = false`) — ถ้าใช้ mailer default ของ Supabase ผู้ใช้ทั่วไปมักไม่ได้รับอีเมลยืนยัน/รีเซ็ต
  3. **Email Templates** ให้ใช้ token_hash → `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard` (และ recovery → `type=recovery&next=/auth/update-password`)
  4. (ทางเลือก dev) ถ้าต้องการสมัครแล้วใช้งานได้ทันทีโดยไม่ต้องยืนยันอีเมล → เปิด "Confirm email" = off
- **ความเสี่ยงที่ทราบ:** `profiles public read` เปิดให้ anon อ่านทุกคอลัมน์ (รวม `phone_number`, `gender`) — ควรจำกัดในงาน Privacy/RLS แยก

### 2026-12-03 — ทำให้แอปใช้ Supabase credential จาก root `.env.local` ได้ (fallback ใน next.config)

- **ประเภท:** แก้ (env loading) — ไม่แตะ Business Logic / Routing / Auth Flow / Database
- **สถานะ:** 🧪 ทำเสร็จ + ทดสอบแล้ว รอผู้ใช้ยืนยัน
- **บริบท:** credential ของ Supabase ทั้งหมดเก็บที่ root `E:\Divaparadises\.env.local` แต่ **Next.js อ่าน env เฉพาะโฟลเดอร์แอป** (`apps/divaparadises-web/.env.local` → `.env`) ไม่ได้อ่าน root
- **ผลตรวจเทียบค่า (SHA256 fingerprint — ไม่เปิดเผยค่า):** `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` · `SUPABASE_URL` · `SUPABASE_PUBLISHABLE_KEY` · `SUPABASE_SECRET_KEY` **ตรงกันทุกคีย์** ระหว่าง `apps/divaparadises-web/.env` กับ root `.env.local` → ไม่ใช่สาเหตุของปัญหา auth
  - คีย์ที่มีเฉพาะ root: `NEXT_PUBLIC_SUPABASE_ANON_KEY` (legacy JWT) · `SUPABASE_SERVICE_ROLE_KEY`
  - คีย์ที่มีเฉพาะแอป: `DATABASE_URL` (Prisma local) · `SUPABASE_PROJECT_REF`
- **สิ่งที่ทำ:** เพิ่ม fallback ใน `apps/divaparadises-web/next.config.ts`
  - parse root `.env.local` ด้วย `dotenv` (ไม่เขียนทับค่าเดิม: เติมเฉพาะ key ที่ยังว่าง)
  - **whitelist 5 คีย์เท่านั้น** (2 NEXT_PUBLIC + 3 SUPABASE_*) ไม่ดึง secret อื่นเข้ามา
  - ถ้าไม่พบไฟล์ (เช่นบน Vercel ที่ใช้ Environment Variables) → ข้ามอย่างปลอดภัย
- **ผลทดสอบ (รันจริง)**
  - `npx tsx` import `next.config.ts` ในโปรเซสใหม่ (ยังไม่มี env ของแอป): `BEFORE={url:false,key:false,secret:false}` → **`AFTER={url:true,key:true,secret:true,hostLooksRight:true}`**
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc) · build `Compiled successfully`
  - client bundle มีค่า Supabase URL (3 hits) → `NEXT_PUBLIC_*` ถูก inline ตามปกติ
- **หมายเหตุ:** ลำดับความสำคัญยังเป็นของโฟลเดอร์แอปก่อนเสมอ (`.env.local` > `.env` > root `.env.local` เป็น fallback) · ไม่มีไฟล์ `.env*` ถูกแก้/ย้ายในรอบนี้
- **ค้าง:** config ฝั่ง Supabase Dashboard (Site URL / Redirect URLs / SMTP / Email templates) ตามบันทึกก่อนหน้า — Management API ตอบ 403

### 2026-12-03 — สรุปสถานะไฟล์ env (`.env` / `.env.local`) + ขยาย fallback ให้รองรับ `.env`

- **ประเภท:** ตรวจ (env/gitignore) + แก้ (next.config candidates, เอกสาร template)
- **สถานะ:** 🧪 ทำเสร็จ + ทดสอบแล้ว รอผู้ใช้ยืนยัน
- **ผลตรวจไฟล์ env (มีจริงบนเครื่อง)**
  | ไฟล์ | มี | ขนาด | หมายเหตุ |
  |---|---|---|---|
  | `E:\Divaparadises\.env` | ❌ ไม่มี | – | ไม่มีไฟล์นี้ (ไม่ต้องสร้าง) |
  | `E:\Divaparadises\.env.local` | ✅ | 6,633 B | **แหล่ง credential หลัก** (root) |
  | `E:\Divaparadises\.env.example` | ✅ | 4,310 B | template (tracked) |
  | `apps\divaparadises-web\.env` | ✅ | 5,139 B | คีย์ที่แอปใช้ (ค่าตรงกับ root) |
  | `apps\divaparadises-web\.env.local` | ✅ | 1,285 B | มีเฉพาะ `VERCEL_OIDC_TOKEN` (ทับ `.env` เฉพาะคีย์นี้) |
- **ความปลอดภัยของ git:** ไฟล์ env จริง **ไม่ถูก track** — track เฉพาะ `.env.example`
  - root: `.gitignore:15:.env` · `.gitignore:17:.env.local`
  - app: `apps/divaparadises-web/.gitignore:49:.env*`
- **สิ่งที่แก้**
  - `next.config.ts`: ขยาย candidate ของ fallback จาก 2 → 4 เส้นทาง (`../../.env.local` → `../../.env` → `../.env.local` → `../.env`) โดยยัง **เติมเฉพาะคีย์ที่ว่าง** และคง whitelist 5 คีย์เดิม
  - `.env.example`: อัปเดตชื่อโปรเจกต์เป็น `otexdelnzlfzaqvjnbkt` และเพิ่มคีย์ที่โค้ดอ่านจริง (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`) พร้อมหมายเหตุ server-only
- **ผลทดสอบ (รันจริง)**
  - import `next.config.ts` ในโปรเซสใหม่: `BEFORE={url:false,key:false,secret:false}` → **`AFTER={url:true,key:true,secret:true,hostOk:true}`**
  - `npm run verify` → **`VERIFY_EXIT=0`** · `The schema at prisma\schema.prisma is valid` · `Compiled successfully in 2.4s`
- **หมายเหตุ:** ไม่ได้สร้าง/แก้/ย้ายไฟล์ `.env` หรือ `.env.local` ใด ๆ · ไม่มี secret ถูกเขียนลงเอกสาร

### 2026-12-03 — Email Verification Flow: เพิ่มหน้า `/auth/confirmed` + ปรับ fallback ของ callback/confirm (ยังไม่ commit)

- **ประเภท:** เพิ่ม/แก้ (auth redirect flow) — ไม่แตะ Business Logic / session / proxy / ฐานข้อมูล
- **สถานะ:** 🧪 แก้ใน local + ทดสอบผ่านแล้ว · **ยังไม่ commit / ยังไม่ push** (ตามคำสั่งผู้ใช้)
- **สาเหตุที่พบ (ยืนยันด้วย GoTrue `/auth/v1/verify` + token ปลอม — ไม่สร้าง/แก้ผู้ใช้)**
  - **Site URL ที่ใช้งานจริงใน Supabase = `https://divaparadises-main-divaparadises-3987s-projects.vercel.app`** (ไม่ใช่ `divaparadises-main.vercel.app`)
  - **redirect_to ทุกค่าที่ทดสอบถูก fallback ไป Site URL** (production, โดเมนสำรอง, localhost, โดเมนปลอม) → **Redirect URLs ยังไม่มีค่าเหล่านี้ใน allow-list** ⇒ ลิงก์ยืนยันพาผู้ใช้ไปโดเมน Vercel ที่ไม่ใช่แอป = หน้าเปล่า/หน้า Vercel
  - Management API อ่าน config ไม่ได้ (`/v1/projects/<ref>` และ `/config/auth` = 403, `/v1/projects` = 200 แต่คืน 0 โปรเจกต์) → ต้องตั้งค่าใน Dashboard
- **ไฟล์ที่เพิ่ม:** `src/app/auth/confirmed/page.tsx` (หน้าสำเร็จ ใช้ `AuthShell`, static, ปุ่ม "เข้าสู่ระบบ" → `/auth/login` และ "กลับสู่หน้าแรก" → `/`)
- **ไฟล์ที่แก้**
  - `src/app/auth/callback/route.ts` — ค่าเริ่มต้นของ `next` เปลี่ยน `/dashboard` → **`/auth/confirmed`** (คง `exchangeCodeForSession`, error path, `safeNextPath`)
  - `src/app/auth/confirm/route.ts` — `type=email` → ค่าเริ่มต้น **`/auth/confirmed`**, type อื่นคง `/dashboard`
  - `next.config.ts` — เพิ่ม `quiet: true` ให้ dotenv (ตัด log "injected env" ตอน build/start)
- **ผลทดสอบ (รันจริง)**
  - `npm run verify` → **`VERIFY_EXIT=0`** · `schema is valid` · `Compiled successfully` · route table มี `/auth/confirmed` (static)
  - runtime `/auth/confirmed` → **200** (`text/html; charset=utf-8`) และ HTML ที่ build แล้วมีครบ: 🎉 ยืนยันบัญชีสำเร็จแล้ว · ยินดีต้อนรับสู่ DIVAPARADISES · บัญชีของคุณได้รับการยืนยันเรียบร้อยแล้ว ✅ · เนื้อหา 3 ย่อหน้า · `Create • Share • Inspire • Build Your World` · `href="/auth/login"` · `href="/"` (ตรวจด้วยสคริปต์ Node อ่านไฟล์ UTF-8 ทั้ง 12 ข้อ = **true ทุกข้อ**)
  - `/auth/callback` (ไม่มี code) → **307** `/auth/error?error=Missing authorization code`
  - `/auth/callback?code=…` (code ปลอม) → **307** `/auth/error?error=PKCE code verifier not found…` (error path ทำงาน)
  - `/auth/confirm` (ไม่มี token) → **307** `/auth/error?error=Missing token_hash or type`
- **ยังค้าง (ต้องทำก่อนใช้งานจริงได้)**
  1. **Supabase → Authentication → URL Configuration**: Site URL = `https://divaparadises-main.vercel.app` และเพิ่ม Redirect URLs: `…/auth/callback`, `…/auth/confirmed`, `…-divaparadises-3987s-projects.vercel.app/auth/{callback,confirmed}`, `http://localhost:3000/auth/{callback,confirmed}`
  2. **Commit + push** งานที่ค้าง (ยังไม่อนุมัติ) → Vercel deploy เพื่อให้ `/auth/register`, `/auth/register/success`, `/auth/confirmed` มีบน production (ปัจจุบัน production ยัง 404)
  3. ทดสอบ E2E จริง: สมัคร → อีเมล → กดลิงก์ → `/auth/confirmed` → เข้าระบบ

### 2026-12-03 — ทดสอบ E2E Auth บน local (สมัคร → ยืนยัน → หน้าสำเร็จ → เข้าระบบ) + ตรวจ Roadmap

- **ประเภท:** ทดสอบ (ไม่แก้โค้ดเพิ่ม) — สร้างผู้ใช้ชั่วคราวและลบทิ้งแล้ว
- **สถานะ:** 🧪 local ผ่านทุกขั้น · **production ยังไม่ผ่าน** (รอ Supabase config + deploy)
- **วิธีทดสอบ:** ใช้ Supabase Admin `generate_link` ขอ token ยืนยันจริง (ไม่ต้องเปิดอีเมล) → ยิงเข้า route ของแอปบน local production build
- **ผลทดสอบ (รันจริง)**
  | # | ขั้น | ผล |
  |---|---|---|
  | 1 | สมัคร (unconfirmed) | **200** · สร้างผู้ใช้สำเร็จ |
  | 2 | `admin/generate_link` | **200** · ได้ `hashed_token` · **`redirect_to = https://divaparadises-main-divaparadises-3987s-projects.vercel.app/`** (ยืนยันว่าใช้ Site URL เดิม) |
  | 3 | `GET /auth/confirm?token_hash=…&type=email` | **307 → `http://localhost:3309/auth/confirmed`** + `Set-Cookie` (session ถูกตั้ง) |
  | 4 | `GET /auth/confirmed` | **200** · มีหัวข้อ "ยืนยันบัญชีสำเร็จแล้ว" · มีปุ่ม `href="/auth/login"` |
  | 5 | trigger สร้าง profile | ✅ มีแถว `username` / `account_name` ถูกต้อง |
  | 6 | เข้าระบบด้วยรหัสผ่านหลังยืนยัน | **200** · ได้ `access_token` · `email_confirmed_at` มีค่า |
  | 7 | cleanup | delete user **200** · delete profile **204** · profiles กลับมา **3** แถว |
- **ผลตรวจ Roadmap**
  - ✅ โค้ด `/auth/confirmed` + fallback ของ callback/confirm — **ทำแล้วใน local** (ยังไม่ commit)
  - ❌ **Supabase URL Configuration ยังไม่ตั้ง** — พิสูจน์ด้วย `redirect_to` ที่ส่งไปถูกเมินทุกกรณี และ `generate_link` คืน `redirect_to` เป็นโดเมน Vercel ยาว (Site URL เดิม)
  - ❌ **Production ยังไม่มีหน้าใหม่** — `/auth/register` = **404**, `/auth/confirmed` = **404** (โค้ดยังไม่ถูก deploy)
  - ❓ **การส่งอีเมลจริง (SMTP)** ยังไม่ยืนยัน — ไม่สามารถทดสอบกล่องจดหมายแทนผู้ใช้ได้
- **สรุปสาเหตุหน้าเปล่า (ยืนยันซ้ำ):** ลิงก์ในอีเมลใช้ `{{ .ConfirmationURL }}` → ไป `/auth/v1/verify` → redirect ไป **Site URL = `divaparadises-main-divaparadises-3987s-projects.vercel.app/`** (โดเมนไม่มีหน้าแอป/ไม่มี callback) ⇒ ผู้ใช้เห็นหน้า Vercel/หน้าเปล่า
- **สิ่งที่ต้องทำต่อ (เรียงลำดับ)**
  1. Supabase → Authentication → URL Configuration: Site URL = `https://divaparadises-main.vercel.app` · Redirect URLs: `…/auth/callback`, `…/auth/confirmed` (ทั้งโดเมน production และ deployment URL) + `http://localhost:3000/auth/{callback,confirmed}`
  2. (แนะนำ) Email Template "Confirm signup" ใช้ token_hash → `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/auth/confirmed`
  3. Commit + push (ยังไม่อนุมัติ) → Vercel deploy
  4. ทดสอบ E2E บน production ซ้ำ (ขั้นเดียวกับตารางข้างบน)

### 2026-12-03 — ✅ ตั้งค่า Supabase สำเร็จ + Deploy production + ทดสอบ E2E บน production ผ่าน

- **ประเภท:** ตั้งค่า (Supabase) + deploy (commit/push) + ทดสอบ
- **สถานะ:** ✅ ทดสอบผ่านบน production (รอผู้ใช้ยืนยันผลรวม)
- **Commit ที่ deploy:** `cdd34ef` — `feat(auth): email verification success page + reliable redirect flow` (push ขึ้น `main` สำเร็จ `32eab47..cdd34ef`)
- **ผลตรวจ Supabase URL Configuration (รันจริง)**
  | redirect_to ที่ส่งไป | honored |
  |---|---|
  | `https://divaparadises-main.vercel.app/auth/callback` | ✅ **true** |
  | `https://divaparadises-main.vercel.app/auth/confirmed` | ✅ **true** |
  | `http://localhost:3000/auth/callback` | ❌ false (ยังไม่อยู่ใน allow-list — fallback ไป production) |
  | `generate_link` + `redirect_to=…/auth/callback` | ✅ `redirect_to` = ค่าที่ขอ (honored) |
  - Site URL ที่มีผล = `https://divaparadises-main.vercel.app` (ยืนยันจาก fallback ของ verify)
- **ผลทดสอบ production (`https://divaparadises-main.vercel.app`)**
  | Route | ผล |
  |---|---|
  | `/` · `/auth/login` · `/auth/register` · `/auth/register/success` · `/auth/confirmed` | **200 ทุกหน้า** (เดิม 404 → หลัง deploy หายแล้ว) |
  | `/auth/callback` (ไม่มี code) | **307** → `/auth/error?error=Missing authorization code` |
  | `/auth/confirm` (ไม่มี token) | **307** → `/auth/error?error=Missing token_hash or type` |
  | เนื้อหา `/auth/confirmed` | ✅ หัวข้อ · คำต้อนรับ · ข้อความยืนยัน · footer · ลิงก์ `/auth/login` + `/` ครบทั้งหมด |
- **E2E production (สร้างผู้ใช้ชั่วคราว → ลบทิ้ง)**
  1. สมัคร (unconfirmed) → **200**
  2. `generate_link` + `redirect_to=…/auth/callback` → **honored = true**
  3. กดลิงก์อีเมล → **303 → `https://divaparadises-main.vercel.app/auth/callback`** (เข้าสู่โดเมนแอปจริงแล้ว ไม่ใช่โดเมน Vercel เดิม)
  4. `GET /auth/confirm?token_hash=…&type=email` บน production → **307 → `/auth/confirmed`** + **Set-Cookie** (session ถูกสร้าง)
  5. เข้าระบบด้วยรหัสผ่านหลังยืนยัน → **200** + `access_token` + `email_confirmed_at` มีค่า
  6. cleanup → delete user **200** / delete profile **204**
- **สิ่งที่ยังเหลือ (แนะนำ ไม่บล็อก)**
  1. เพิ่ม `http://localhost:3000/auth/callback` และ `http://localhost:3000/auth/confirmed` ใน Supabase Redirect URLs (ตอนนี้ยังไม่ผ่าน — ลิงก์ยืนยันจาก dev จะวิ่งไป production)
  2. (แนะนำ) เปลี่ยน Email Template "Confirm signup" เป็น token_hash → `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/auth/confirmed` เพื่อให้ยืนยันได้จากทุกอุปกรณ์/เบราว์เซอร์ (template เดิมใช้ PKCE ต้องเปิดลิงก์ในเบราว์เซอร์เดียวกัน)
  3. ตั้ง Custom SMTP เพื่อให้ผู้ใช้ทั่วไปได้รับอีเมลจริง

### 2026-12-03 — ปรับหน้า Auth Error ให้แยกตาม `error_code` (otp_expired) + หน้า resend รับอีเมลเองได้

- **ประเภท:** เพิ่ม/แก้ (auth UX) — ไม่แตะ Business Logic / session / routing / ฐานข้อมูล
- **สถานะ:** 🧪 ทำเสร็จ + ทดสอบแล้ว · **ยังไม่ commit / ยังไม่ push**
- **สิ่งที่ทำ**
  1. **`src/components/auth/auth-error-content.tsx` (ใหม่)** — client component ที่:
     - อ่าน error จาก **query string** (`error`, `error_code`, `error_description`) ที่ส่งมาจาก server
     - อ่าน error จาก **hash** (`#error=access_denied&error_code=otp_expired&…`) ซึ่ง Supabase ใช้ใน implicit flow — ใช้ `useSyncExternalStore` (ไม่ใช้ setState ใน effect ตามกฎ `react-hooks/set-state-in-effect`)
     - ล้าง error hash ออกจาก URL หลังอ่านแล้ว (`history.replaceState`)
     - **`otp_expired` / expired / invalid-or-expired / already-used** → แสดง:
       - หัวข้อ "ลิงก์นี้ถูกใช้งานแล้ว หรือหมดอายุแล้ว"
       - "หากคุณได้ยืนยันอีเมลสำเร็จไปก่อนหน้านี้ คุณสามารถเข้าสู่ระบบได้ทันที"
       - "หากยังไม่ได้ยืนยันบัญชี กรุณาขอลิงก์ยืนยันใหม่"
       - ปุ่ม **เข้าสู่ระบบ** (`/auth/login`) + **ขออีเมลยืนยันใหม่** (`/auth/register/success` แนบ `?email=` ถ้ามี)
     - error อื่น ๆ → **fallback กลาง** "ยืนยันตัวตนไม่สำเร็จ" + ข้อความอธิบาย + ปุ่ม "กลับไปหน้าเข้าสู่ระบบ" / "ขอลิงก์ตั้งรหัสผ่านใหม่"
  2. **`src/app/auth/error/page.tsx`** — เหลือหน้าที่อ่าน `searchParams` (error, error_code, error_description, email) แล้วส่งต่อ component
  3. **`src/components/auth/sign-up-success-content.tsx`** — รองรับกรณีไม่มีอีเมล: แสดงช่องกรอกอีเมล (`#resend-email`) เพื่อกด "ส่งอีเมลยืนยันอีกครั้ง" ได้จริง + ปรับ `emailRedirectTo` เป็น `?next=/auth/confirmed` + แสดงข้อความ error จาก Supabase
- **ผลทดสอบ (รันจริง บน local production build)**
  | กรณี | ผล |
  |---|---|
  | `/auth/error?error_code=otp_expired` | **200** · หัวข้อ expired · คำอธิบาย 2 บรรทัด · ปุ่มทั้ง 2 · **ไม่มี**หัวข้อ generic |
  | `…&email=user@example.com` | **200** · ลิงก์ resend มี `?email=user%40example.com` |
  | `/auth/error` (ไม่มี params) | **200** · หัวข้อ generic · มีลิงก์ forgot-password · ไม่มีข้อความ expired |
  | `/auth/error?error=Missing token_hash or type` | **200** · ข้อความไทยที่แปลไว้ |
  | `/auth/register/success` (ไม่มีอีเมล) | **200** · มีช่องกรอก `id="resend-email"` + ปุ่มส่งใหม่ |
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc) — หลังแก้ lint error `react-hooks/set-state-in-effect`
- **ค้าง:** ยังไม่ commit/push (รออนุมัติ) · production ยังใช้หน้า error เวอร์ชันเดิม

#### ✅ อัปเดต: commit + deploy + ทดสอบบน production ผ่าน

- **Commit:** `76ed585` — `feat(auth): error page detects error_code (otp_expired) with resend flow` (push ขึ้น `main` สำเร็จ · working tree สะอาด)
- **ผลทดสอบบน production (`https://divaparadises-main.vercel.app`) หลัง deploy**
  | กรณี | ผล |
  |---|---|
  | `/auth/error?error_code=otp_expired` | **200** · มีหัวข้อ "ลิงก์นี้ถูกใช้งานแล้ว หรือหมดอายุแล้ว" |
  | `…&email=user@example.com` | **200** · คำอธิบาย "หากคุณได้ยืนยันอีเมลสำเร็จไปก่อนหน้านี้…" + "หากยังไม่ได้ยืนยันบัญชี…" ครบ · ปุ่ม `href="/auth/login"` · ลิงก์ `auth/register/success?email=user%40example.com` |
  | `/auth/error` (fallback) | **200** · หัวข้อ "ยืนยันตัวตนไม่สำเร็จ" · มีลิงก์ forgot-password · ไม่มีข้อความ expired |
  | `/auth/register/success` (ไม่มีอีเมล) | **200** · มีช่องกรอก `id="resend-email"` |
- **หมายเหตุ:** deploy ใช้เวลาประมาณ 1 รอบ polling (~20–40 วินาที) แล้วหน้าใหม่ขึ้นจริง

### 2026-12-03 — Supabase Users "Display Name" ว่าง: เพิ่ม `display_name` ใน metadata + backfill ผู้ใช้เดิม (A + C)

- **ประเภท:** แก้ (signup metadata) + แก้ข้อมูล auth.users (backfill)
- **สถานะ:** 🧪 ทำเสร็จ + ทดสอบแล้ว · **โค้ดยังไม่ commit** (backfill ฝั่ง DB มีผลทันทีแล้ว)
- **ผลตรวจก่อนแก้ (อ่านอย่างเดียว)**
  - `auth.users.raw_user_meta_data` ของผู้ใช้จริงมีคีย์: `account_name, avatar_initials, country, country_name, email, email_verified, gender, phone_number, phone_verified, sub, username`
  - **`display_name` = null · `full_name` = null** ทั้ง 2 ผู้ใช้ → ตรงกับอาการช่อง Display Name ว่างใน Dashboard
  - `register-form.tsx` (บรรทัด 159–167) ส่งเฉพาะ `account_name` ไม่มี `display_name`
  - Trigger `handle_new_user` อ่าน `account_name` → สร้าง `public.profiles` ได้ถูกต้อง (ไม่ใช่ต้นเหตุ)
- **A) แก้โค้ด** — `src/components/auth/register-form.tsx` เพิ่มใน `options.data`:
  - `display_name: values.accountName.trim()`
  - `full_name: values.accountName.trim()`
  - คง `account_name` เดิมไว้ (trigger + โค้ดเดิมใช้)
- **C) Backfill ผู้ใช้เดิม (รันบน Supabase จริง ใน transaction)**
  - เติมเฉพาะเมื่อ `display_name` ว่าง: ใช้ `account_name` → fallback อีเมล (ก่อน `@`)
  - เติม `full_name` เฉพาะเมื่อว่างเช่นกัน
  - **ผล: อัปเดต 2 แถว** (`pha***` → "Phase Three" · `div***` → "divaparadises@gmail.com") · ไม่แตะ `public.profiles`
- **ผลทดสอบ (รันจริง)**
  - จำลอง signup ด้วย payload เดียวกับฟอร์ม → `user_metadata` มี `display_name`, `full_name`, `account_name`, `username` ครบ · trigger สร้าง profile (username/account_name/avatar_initials) ✅ · cleanup delete user **200** / profile **204**
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc)
- **ค้าง:** ต้อง commit + push เพื่อให้ผู้สมัครใหม่บน production ได้ metadata ใหม่ (ผู้ใช้เดิมเห็น Display Name ใน Dashboard แล้วตั้งแต่ตอน backfill)

#### ผลทดสอบตามข้อ 5 (รันจริง — ยังไม่ commit)

- **metadata mapping (ผู้ใช้ใหม่):** สร้างผู้ใช้ด้วย payload เดียวกับ `register-form` → `auth.users.raw_user_meta_data` มีคีย์
  `account_name, avatar_initials, country, country_name, **display_name**, email_verified, **full_name**, gender, phone_number, username`
  → `display_name = "Final Tester"` · `full_name = "Final Tester"` ✅
- **ผู้ใช้เดิมหลัง backfill:** `div***` → display_name/full_name = `divaparadises@gmail.com` · `pha***` → `Phase Three` ✅
- **client bundle:** พบสตริง `display_name` ใน `.next/static` (1 hit) → ยืนยันว่าโค้ดที่ build จะส่งค่านี้ออกไปจริง
- **ทดสอบ signup ผ่าน `/auth/v1/signup` (anon):** **429** · `x-sb-error-code: over_email_send_rate_limit` — Supabase จำกัดจำนวนอีเมลยืนยัน/ชั่วโมง เพราะสร้างผู้ใช้ทดสอบหลายรอบ (ไม่ใช่บั๊กของแอป) → ต้องรอ quota รีเซ็ต (~1 ชม.) หรือตั้ง **Custom SMTP** เพื่อทดสอบสมัครจริงผ่านอีเมล
- **ยืนยันว่าไม่แก้ trigger:** `handle_new_user` ยังเป็นเวอร์ชันเดิม (อ่าน `account_name` เท่านั้น) · ไม่มีการเขียน `auth.users` จาก trigger · การแก้ `auth.users` ครั้งเดียวคือ backfill (C) ที่รันด้วยมือใน transaction
- **ผลทดสอบอื่น:** `npm run verify` → **`VERIFY_EXIT=0`** · cleanup ผู้ใช้ทดสอบครบ (delete user 200 / profile 204)

#### ลองสมัครจริงซ้ำหลังรอ quota (ยังไม่สำเร็จ)

- ลอง `POST /auth/v1/signup` ซ้ำ **5 ครั้ง** (ห่างกัน 40 วินาที) → **429 ทุกครั้ง** · `x-sb-error-code: over_email_send_rate_limit` · message `email rate limit exceeded`
- **สรุป:** Supabase (built-in mailer) ยังไม่รีเซ็ตโควตาส่งอีเมล — ไม่ใช่บั๊กของแอป และไม่เกี่ยวกับ metadata
- **ทางเลือกที่แนะนำ**
  1. **ตั้ง Custom SMTP** (Supabase → Authentication → SMTP) → ลบข้อจำกัดอีเมลของ built-in mailer และทำให้ผู้ใช้จริงได้รับอีเมล
  2. รอ window รีเซ็ต (ปกติระดับชั่วโมง) แล้วให้ Cline ลองซ้ำอีกครั้ง
  3. ทดสอบในเบราว์เซอร์เองหลังตั้ง SMTP → แล้วตรวจ Display Name ใน Authentication → Users
- **หมายเหตุ:** การพิสูจน์ metadata mapping ยังทำได้ครบด้วย admin path (payload เดียวกับฟอร์ม) → `display_name` / `full_name` ถูกเขียนลง `auth.users.raw_user_meta_data` จริง

### 2026-12-03 — Phase 2A.1: Profiles Completion (คอลัมน์ + backfill + CHECK + Security Hardening) — รันจริงบน Supabase

- **ประเภท:** แก้โครงสร้างฐานข้อมูล (Supabase public schema) + แก้โค้ด 1 ไฟล์
- **สถานะ:** 🧪 รัน migration + verification ผ่านแล้ว · **ยังไม่ commit / ยังไม่ push**
- **ขอบเขตที่ทำ (ตามที่อนุมัติ 1–4)**: เพิ่มคอลัมน์ · backfill `display_name` · CHECK constraints · Security Hardening
  **ไม่ทำ**: Storage buckets · avatar upload · cover upload (เลื่อนเป็น 2A.2)
- **Backup ก่อน migrate:** `backups/pre-profiles-2a1-<timestamp>.dump` (pg_dump -n public, ~13.9 KB, exit 0)
- **ไฟล์ SQL (ใหม่, ไม่ได้ commit):** `docs/sql/20261203-profiles-2a1-up.sql` · `docs/sql/20261203-profiles-2a1-down.sql` (dry-run ด้วย BEGIN/ROLLBACK ผ่านก่อนรันจริง)
- **ผลรัน migration:** `psql -v ON_ERROR_STOP=1 -f …up.sql` → **exit 0 / COMMIT**
- **ผลตรวจโครงสร้าง**
  - คอลัมน์ใหม่ 7 ตัว: `display_name text` · `cover_url text` · `date_of_birth date` · `date_of_birth_visibility text NOT NULL default 'private'` · `level int NOT NULL default 1` · `exp int NOT NULL default 0` · `points int NOT NULL default 0`
  - CHECK 7 ตัว: `profiles_display_name_len` · `profiles_bio_len` · `profiles_username_format` · `profiles_dob_visibility` · `profiles_level_min` · `profiles_exp_nonneg` · `profiles_points_nonneg`
  - Backfill: `display_name` = "Phase Three" (จาก `account_name`) · `account_name` เดิมไม่ถูกแก้
  - Table grants: `anon` = **ไม่มีสิทธิ์ใดเลย** · `authenticated` = `SELECT` เท่านั้น
  - คอลัมน์ที่ `authenticated` อัปเดตได้ (11): display_name, username, avatar_url, cover_url, bio, country, country_name, date_of_birth, date_of_birth_visibility, account_name*, avatar_initials* (*ช่วงเปลี่ยนผ่าน)
  - `level` / `exp` / `points` / `id` / `created_at` / `updated_at` → **ไม่มีสิทธิ์ UPDATE**
  - RLS ยังเปิด (`relrowsecurity = true`)
- **ผลตรวจเชิงพฤติกรรม (REST จริง)**
  | ทดสอบ | ผล |
  |---|---|
  | anon `GET /rest/v1/profiles` | **401 · 42501** permission denied ✅ |
  | anon RPC `check_username_available` | **200 · true** ✅ (SECURITY DEFINER ยังใช้ได้) |
  | authenticated PATCH `display_name` | **200** ค่าเปลี่ยนจริง ✅ |
  | authenticated PATCH `level: 99` | **403 · 42501** ✅ ถูกปฏิเสธ |
  | authenticated PATCH `points: 999` | **403 · 42501** ✅ ถูกปฏิเสธ |
  | authenticated อ่านแถวตัวเอง | **200** (display_name/level/exp/points) ✅ |
  | payload แบบ `PATCH /api/profile` (ไม่มี updated_at) | **200** · `updated_at` เปลี่ยนโดย trigger ✅ |
- **Regression ที่พบและแก้แล้ว:** `updateCreatorProfile` เดิมส่ง `updated_at` เอง → หลังตัดสิทธิ์จะโดน 42501
  → แก้ `src/lib/supabase/profile.ts` ไม่ส่ง `updated_at` (ให้ trigger `profiles_touch_updated_at` ตั้งให้) · `npm run verify` → **`VERIFY_EXIT=0`**
- **คงเหลือ/ถัดไป (2A.2)**: Storage buckets `avatars`/`covers` + policies · อัปโหลด avatar/cover · อัปเดต select/validation/UI ให้ใช้ `display_name`, `cover_url`, `date_of_birth`, `date_of_birth_visibility`, `level/exp/points` · ถอน `account_name`/`avatar_initials` ออกจาก UPDATE grant เมื่อโค้ดย้ายครบ

### 2026-12-03 — Phase 2B: Roles & User Roles (roles + user_roles + RLS + RPC) — Apply จริง + Verification ผ่าน

- **ประเภท:** เพิ่มระบบสิทธิ์ (ตาราง + ฟังก์ชัน + RLS) บน Supabase
- **สถานะ:** 🧪 Apply + Verification ผ่านแล้ว · **Owner bootstrap ยังไม่ทำ** (รอสร้างบัญชีจริง)
- **Backup ก่อน apply:** `backups/pre-roles-20261204-005728.dump` (18,119 bytes, pg_dump -n public)
- **ไฟล์ SQL:** `docs/sql/20261203-roles-2b-up.sql` · `docs/sql/20261203-roles-2b-down.sql` (dry-run 3 รอบ: UP · UP→DOWN cycle · scenario ด้วย `request.jwt.claims` — ผ่านทั้งหมด)
- **สิ่งที่สร้าง**
  - `public.roles` (id, code, label, level, is_staff, description, timestamps) + seed: `owner` 100 (staff) · `super_admin` 90 (staff) · `user` 10
  - `public.user_roles` (id, user_id→auth.users ON DELETE CASCADE, role_id→roles ON DELETE RESTRICT, granted_by, granted_at, UNIQUE(user_id, role_id)) + 2 index
  - Helper: `current_role_level()` · `has_role_level(int)` · `is_owner()` · `is_staff()` (SECURITY DEFINER + `search_path=public`)
  - Admin RPC: `admin_set_user_role(uuid,text)` · `admin_revoke_user_role(uuid,text)` — ตรวจ level ≥ 90 · super_admin มอบได้เฉพาะ level ต่ำกว่าตน · owner เท่านั้นมอบ owner · guard `CANNOT_REVOKE_LAST_OWNER`
  - RLS: `roles` SELECT ให้ authenticated · `user_roles` SELECT เฉพาะตัวเองหรือ staff · **ไม่มี write grant** (เขียนผ่าน RPC เท่านั้น)
  - Trigger `on_profile_created_grant_user` (AFTER INSERT บน `profiles`) → มอบ role `user` อัตโนมัติ
  - Backfill ผู้ใช้เดิม → role `user`
  - (ระหว่างตรวจ) `REVOKE EXECUTE … on_profile_created_grant_user() FROM authenticated`
- **ผล Verification — โครงสร้าง**: ตารางครบ · roles 3 · functions 7 (SECURITY DEFINER + search_path) · policies 2 · grants: authenticated=SELECT, anon=none · RLS เปิดทั้ง 3 ตาราง · triggers บน profiles 2 ตัว
- **ผล Verification — พฤติกรรม (REST จริง)**
  - anon `GET /roles` = **401** · anon `GET /user_roles` = **401**
  - ผู้ใช้ใหม่ 2 คน → ได้ role `user` อัตโนมัติ (trigger) · เห็น `user_roles` เฉพาะของตัวเอง (1 แถว) · เห็น `roles` 3 แถว
  - `current_role_level()` ของผู้ใช้ทั่วไป = **10**
  - INSERT `user_roles` ตรง = **403/42501** · `admin_set_user_role` โดยผู้ใช้ทั่วไป = **403/42501 FORBIDDEN**
  - user2 ไม่เห็นแถวของ user1 · cleanup ครบ (delete user 200×2 / profile 204×2)
  - สถานะสุดท้าย: users **1** · profiles **1** · user_roles **1** (ไม่มีข้อมูลทดสอบค้าง)
- **Owner bootstrap:** ยังไม่ทำ (บัญชี `phase3_test` = บัญชีทดสอบ คง role `user`) — รอสร้างบัญชีจริงแล้วจึงมอบ `owner`
- **ค้าง/ถัดไป:** Phase 2C — User Dashboard V1 (ดึง role จริงจาก `roles`/`user_roles` แทน `ACCOUNT_ROLE_LABEL`) · Storage Foundation เลื่อนเป็น Phase 2D

#### Owner Bootstrap (ทำแล้ว — บัญชีจริง)

- บัญชี: `divaparadises@gmail.com` · user_id `2ba3f244-301a-468e-b09a-e47181cd2d68` (confirmed)
- ไฟล์: `docs/sql/20261203-owner-bootstrap.sql` (idempotent, ระบุ uuid ชัดเจน) → `INSERT 0 1` → roles = **owner,user**
- ผลตรวจ (จำลอง JWT ด้วย `request.jwt.claims` + `SET LOCAL ROLE authenticated`):
  - `current_role_level()` = **100** ✅
  - `is_owner()` = **true** ✅ · `is_staff()` = **true** ✅ · `has_role_level(90/100)` = true ✅
  - embedded select: `owner|Owner|100|true` + `user|User|10|false` ✅
  - บัญชีทดสอบ (`phase3_test`): level = 10 · is_owner = false · เห็น `user_roles` 1 แถว ✅

### 2026-12-03 — Phase 2C: User Dashboard V1 (role จริงจาก DB + Level/EXP/Points จริง + display_name)

- **ประเภท:** แก้ UI/การอ่านข้อมูล — **ไม่แตะฐานข้อมูล**
- **สถานะ:** 🧪 implement + verify ผ่านแล้ว · **ยังไม่ commit / ยังไม่ push**
- **การอนุมัติที่ใช้ (Q1–Q4)**: Q1 embedded select (ไม่สร้าง RPC) · Q2 ลบ `ACCOUNT_ROLE_LABEL` · Q3 รวม S1+S2 · Q4 เลื่อน S3/S4 (role colors / staff menu)
- **ไฟล์ที่เพิ่ม**
  - `src/lib/supabase/roles.ts` — `getUserRole(userId)` (React `cache()`, embedded select `user_roles → roles`, เลือก level สูงสุด, `FALLBACK_ROLE = user/User/10`)
  - `docs/sql/20261203-owner-bootstrap.sql`
- **ไฟล์ที่แก้**
  - `src/lib/supabase/profile.ts` — `CreatorProfile` + `PROFILE_FIELDS` เพิ่ม `display_name`, `level`, `exp`, `points` · `updateCreatorProfile` เขียนทั้ง `account_name` และ `display_name` (กัน display_name ค้างค่าเดิม)
  - `src/app/dashboard/page.tsx` — `role.label` จาก DB · `displayName` priority: display_name → account_name → username → email · เพิ่ม `ProfileStatsCard` (Level/EXP/Points จริง)
  - `src/app/profile/page.tsx` — role จริง · Level/EXP/Points จาก DB (`profile?.level ?? 1` ฯลฯ) · display priority · initial ของฟอร์มใช้ `display_name` ก่อน
  - `src/components/dashboard/SectionPlaceholder.tsx` — role จริง + display priority
  - `src/lib/site-content.ts` — **ลบ `ACCOUNT_ROLE_LABEL`** (ตรวจแล้วเหลือ 0 references)
- **ผลทดสอบ (รันจริง)**
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc)
  - REST: ผู้ใช้ใหม่ → `user_roles` 1 แถว top = `user|User|10|false` ✅; หลัง grant `super_admin` → 2 แถว top = `super_admin|SuperAdmin|90|true` ✅ (พิสูจน์ว่า `getUserRole` เลือก level สูงสุดถูกต้อง)
  - RPC: `current_role_level()` = 90 · `is_staff()` = true สำหรับ super_admin ✅
  - profiles: `display_name` = **null** สำหรับผู้ใช้ใหม่ (trigger ยังไม่เซ็ต) → UI ตกไป fallback `account_name` ได้ ✅ (ยืนยันดีไซน์ fallback)
  - หน้าเว็บ (local prod build): `/` 200 · `/auth/login` 200 · `/dashboard` 307 · `/profile` 307 · `/dashboard/wallet` 307 ✅
  - `ACCOUNT_ROLE_LABEL` references = **0** ✅ · cleanup ผู้ใช้ทดสอบครบ
- **หมายเหตุ:** `display_name` ของผู้ใช้ใหม่จะเป็น NULL จนกว่าจะแก้โปรไฟล์ (เพราะไม่แก้ trigger ตามข้อกำหนด) — UI แสดง `account_name` แทนอัตโนมัติ
- **ค้าง:** commit + push (รออนุมัติ) · S3/S4 เลื่อน

### 2026-12-03 — Phase 2D.1: Storage buckets + policies (avatars 5MB · covers 10MB) — Apply จริง + Verification ผ่าน

- **ประเภท:** เพิ่ม Storage (buckets + RLS policies) บน Supabase — **ยังไม่ทำ Upload UI**
- **สถานะ:** 🧪 Apply + Verification ผ่านแล้ว · **ยังไม่ commit / ยังไม่ push**
- **Backup ก่อน apply:** `backups/pre-storage-2d-20261204-013520.dump` (pg_dump -n storage, 151,924 bytes)
- **ไฟล์ SQL:** `docs/sql/20261203-storage-2d-up.sql` · `docs/sql/20261203-storage-2d-down.sql` (dry-run: UP + cycle ผ่าน · พบข้อจำกัดของ Supabase — ดูข้อ "ข้อจำกัด")
- **สิ่งที่สร้าง**
  - bucket `avatars`: public, `file_size_limit = 5,242,880` (5 MB), MIME `image/jpeg|png|webp`
  - bucket `covers`: public, `file_size_limit = 10,485,760` (10 MB), MIME เดียวกัน
  - 8 policies บน `storage.objects`:
    - `avatars public read` / `covers public read` — `for select` (roles = public)
    - `avatars|covers owner insert` — `to authenticated`, `with check (bucket_id=… and foldername(name)[1] = auth.uid())`
    - `avatars|covers owner update` — using + with check เงื่อนไขเดียวกัน
    - `avatars|covers owner delete` — using เงื่อนไขเดียวกัน
- **ผล Verification — โครงสร้าง**: buckets 2 (ค่าตรงตามสเปก) · policies 8 · RLS `storage.objects = true` · table grants คงเดิม (anon/authenticated SELECT/INSERT/UPDATE/DELETE — RLS เป็นตัวคุม)
- **ผล Verification — พฤติกรรม (Storage API จริง · 2 ผู้ใช้ทดสอบ)**
  | ทดสอบ | ผล |
  |---|---|
  | อัปโหลด PNG เข้า `avatars/{uid}/probe.png` | **200** ✅ |
  | anon อ่าน public URL | **200** ✅ |
  | อัปโหลดไปโฟลเดอร์ของผู้ใช้อื่น | **400 · new row violates row-level security policy** ✅ |
  | อัปโหลด `text/plain` | **400 · mime type text/plain is not supported** ✅ |
  | อัปโหลด 5.5 MB เข้า avatars | **400 · The object exceeded the maximum allowed size** ✅ |
  | ผู้ใช้อื่นลบไฟล์ของเรา | **400** ✅ |
  | เจ้าของลบไฟล์ตัวเอง | **200** ✅ |
  | anon อัปโหลด | **400** ✅ |
  | cleanup (ไฟล์ + ผู้ใช้ทดสอบ) | ✅ objects = 0 · users กลับมา 2 |
- **Storage quota / การใช้งาน (ณ วันที่บันทึก)**
  - วัดจาก DB: **objects = 0 · bytes = 0 (0 bytes)** · ไม่มีไฟล์ค้างหลังทดสอบ
  - เพดานต่อไฟล์ (บังคับโดย bucket): avatars **5 MB** · covers **10 MB**
  - เพดานระดับโปรเจกต์ (แผน Supabase) อ่านผ่าน API ไม่ได้ (Management API = 403) → **ต้องยืนยันที่ Dashboard → Settings → Usage/Billing** (อ้างอิงทั่วไป: Free 1 GB storage, Pro 100 GB)
  - แนวทางควบคุมการเติบโต: จำกัดขนาดต่อไฟล์ + ย่อภาพฝั่ง client + ลบไฟล์เก่าแบบ best-effort เมื่อเปลี่ยนรูป (ขั้น Upload UI)
- **ข้อจำกัดที่ค้นพบ (สำคัญต่อ rollback)**
  - Supabase **บล็อก `DELETE FROM storage.objects` และ `DELETE FROM storage.buckets` ผ่าน SQL** (trigger `storage.protect_delete()`)
  - → rollback ต้องลบไฟล์/bucket ผ่าน **Storage API หรือ Dashboard** · SQL down ทำได้เพียงถอด policy
- **ค้าง/ถัดไป:** Upload UI (ProfileForm/ProfileCover + helper + URL origin validation) · commit + push (รออนุมัติ)

### 2026-12-03 — Phase 2D.2a/b/c: Upload Experience (avatar + cover) — implement + verify ผ่าน (ยังไม่ commit)

- **ประเภท:** เพิ่ม/แก้ (client upload UX) — **ไม่แตะฐานข้อมูล/Storage policies**
- **สถานะ:** 🧪 implement + `npm run verify` ผ่าน · **ยังไม่ commit / ยังไม่ push**
- **สถาปัตยกรรม:** Browser → Supabase Storage ตรง (ไม่ผ่าน API route) ตาม D-01
- **ไฟล์ใหม่**
  - `src/lib/storage/image.ts` — `detectImageType()` (magic bytes JPEG/PNG/WebP) · `readMagicBytes()` · `prepareImage()` (ตรวจขนาด/MIME/magic → ย่อด้วย canvas → WebP q0.85; avatar ≤512px, cover ≤1920px) · `formatBytes()` · `IMAGE_LIMITS`
  - `src/lib/storage/uploads.ts` — `uploadProfileImage(kind, userId, blob)` (path `{uid}/{kind}-{uuid}.webp`, `contentType: image/webp`, `cacheControl: 3600`, `upsert: false`) · `deleteProfileImage(url)` (best-effort, รับเฉพาะ URL ของโปรเจกต์)
  - `src/components/profile/ImageUploader.tsx` — เลือกไฟล์/preview/upload/ลบ · แสดงสถานะ "กำลังเตรียมภาพ…/กำลังอัปโหลด…" (Supabase upload ไม่มี progress event) · preview ด้วย CSS background
- **ไฟล์ที่แก้**
  - `src/lib/profile/validation.ts` — เพิ่ม `getStorageHost()` · `parseStorageUrl()` (https + host ของโปรเจกต์ + path `/storage/v1/object/public/{avatars|covers}/…` + กัน `..`) · `isOwnStorageUrl(url, userId, bucket)` · `coverUrlMax` · `validateProfileInput(raw, { userId })` รับ `coverUrl` และบังคับเจ้าของไฟล์
  - `src/lib/supabase/profile.ts` — เพิ่ม `coverUrl` ใน type/select/mapping/patch
  - `src/app/api/profile/route.ts` — รับ `coverUrl` + ส่ง `{ userId }` เข้า validation (ปฏิเสธ URL ภายนอก/ของผู้อื่น) · `toPayload` ใช้ `display_name` ก่อน
  - `src/components/profile/ProfileForm.tsx` — `userId` prop · เปลี่ยนช่อง Avatar URL → `ImageUploader(kind="avatar")` · เพิ่ม `ImageUploader(kind="cover")` · **ลบไฟล์เดิมหลัง PATCH สำเร็จเท่านั้น** (best-effort, กันกรณีกดยกเลิก)
  - `src/components/profile/profile-sections.tsx` — `ProfileCover` รับ `coverUrl` แสดงภาพจริง (CSS background) + fallback ป้ายเดิม
  - `src/app/profile/page.tsx` — ส่ง `userId` + `coverUrl` ให้ฟอร์ม/cover
- **ผลทดสอบ (รันจริง)**
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc) — รอบแรกพบ `TS2304 readMagicBytes` (เขียนทับตอนเพิ่มโค้ด) แก้แล้วผ่าน
  - Unit-style test (`tsx`) ของ validation:
    - `parseStorageUrl`: own avatar/cover → parse ได้ · `http://` → null · external host → null · path ที่มี `..` ถูก normalize แล้วไม่ถือเป็นไฟล์ของผู้ใช้
    - `isOwnStorageUrl`: own avatar **true** · cover-as-avatar **false** · other user **false** · wrong bucket **false** · http **false** · external **false**
    - `validateProfileInput({userId})`: own URLs ผ่าน · external avatar **ถูกปฏิเสธ** · ของผู้ใช้อื่น **ถูกปฏิเสธ** · `http://` cover **ถูกปฏิเสธ** · ค่าว่างผ่าน (null)
  - Runtime (local prod build): `/` 200 · `/auth/login` 200 · `/profile` 307 · `/dashboard` 307
- **ข้อจำกัด/หมายเหตุ**
  - ยังไม่ได้ทดสอบอัปโหลดจริงผ่านเบราว์เซอร์ (ไม่มีบัญชี/รหัสผ่านในรอบนี้) — ควรทดสอบ manual: อัปโหลด avatar/cover, เกินขนาด, ไฟล์ผิดชนิด, กดยกเลิกหลังอัปโหลด (ไฟล์ใหม่จะยังอยู่แต่ DB ไม่ชี้ — orphan ชั่วคราว)
  - magic-byte check เป็นการอ่านเนื้อไฟล์จริงฝั่ง client (ไม่ใช่แค่ MIME) — bucket ยังตรวจ MIME จาก header
  - ยังไม่มี per-user quota / moderation (ตามที่ระบุในแผน)
- **ค้าง:** commit + push (รออนุมัติ)

#### Manual Browser-equivalent Test (บัญชีจริง `divaparadises@gmail.com`) — ผ่านทั้ง 10 ข้อ

> วิธีทดสอบ: สร้าง session จริงผ่าน magic-link (`/auth/confirm`) แล้วใช้ **คุกกี้จริง** ยิงหน้าเว็บ + อัปโหลด/PATCH จริง และจับภาพหน้าจอด้วย **Edge headless (CDP)** โดยไม่เพิ่ม dependency

| # | รายการ | ผล | หลักฐาน |
|---|---|---|---|
| 1 | Avatar Upload | ✅ **200** | `avatar-e2e-*.webp` ใน bucket `avatars` |
| 2 | Cover Upload | ✅ **200** | `cover-e2e-*.webp` ใน bucket `covers` |
| 3 | Preview | ✅ | หน้า `/profile` มี uploader (ปุ่ม "เปลี่ยนรูปโปรไฟล์"/"เปลี่ยนภาพปก" + "ลบรูป") · ไม่มีช่อง `#avatarUrl` เดิม |
| 4 | Save Changes | ✅ **200** · savedAvatar/savedCover = true | `PATCH /api/profile` |
| 5 | URL Stored | ✅ | DB เก็บ public URL ของ Storage (avatars/covers + `{uid}/`) |
| 6 | Replace Existing Image | ✅ **200** · savedNew = true | อัปโหลดไฟล์ใหม่ + PATCH |
| 7 | Invalid File Type | ✅ **400** | `text/plain` ถูกปฏิเสธ |
| 8 | Oversized File (5.5 MB) | ✅ **400** | exceeded the maximum allowed size |
| 9 | Dashboard Rendering | ✅ **200** + พบ avatar URL | screenshot `dashboard-with-avatar.png` (badge OWNER · ROLE: Owner) |
| 10 | Profile Rendering | ✅ **200** + พบ avatar & cover URL | screenshot `profile-upload-avatar-cover.png` |
| + | Server ปฏิเสธ URL ภายนอก | ✅ **400** | "รูปโปรไฟล์ต้องอัปโหลดผ่านระบบของ DIVAPARADISES เท่านั้น" |
| + | Cleanup | ✅ `avatar_url/cover_url` = NULL · `storage.objects = 0` | คืนค่าเดิม + ลบไฟล์ทดสอบ |

- **Screenshots (ใหม่, ยังไม่ commit):** `docs/screenshots/profile-upload-avatar-cover.png` · `docs/screenshots/dashboard-with-avatar.png`
- **หมายเหตุ:** ระหว่างทดสอบ `display_name` ถูกเติมเป็น "Divaparadise" (เดิม NULL) จาก PATCH — ค่าเดียวกับ `account_name`

### 2026-12-04 — ✅ ยืนยันแล้ว: Phase 2D (Storage + Upload) — commit · push · deploy production ผ่าน

- **ประเภท:** ยืนยันผล / deploy
- **สถานะ:** ✅ (ผู้ใช้อนุมัติ commit + push + deploy + รวม screenshots)
- **Commit:** `f8bcb03` — `feat(profile): Phase 2D storage buckets and avatar/cover upload experience` (14 ไฟล์ · +892/−37 · รวม `docs/screenshots/*.png` 2 ไฟล์ และ SQL 2D 2 ไฟล์)
- **ผลทดสอบ (รันจริง):**
  - `npm run verify` → `exit 0` (db:validate · lint · build · tsc) ก่อน commit
  - `git push origin main` → `d14604f..f8bcb03` (branch protection ถูก bypass โดย owner — repo private ยังใช้ required checks ไม่ได้)
  - Vercel deployment `f8bcb03` → **READY** (production) · alias `divaparadises-main.vercel.app`
  - Production smoke: `/` → 200 · `/login` → 307 `/auth/login` · `/profile` → 307 `/auth/login?from=%2Fprofile` · `/dashboard` → 307
- **ค้าง / ความเสี่ยง:**
  - ยังไม่ได้ทดสอบอัปโหลดบน production ด้วยบัญชีจริง (ทำบน local ด้วย production build เท่านั้น)
  - `localhost:3000/auth/*` ยังไม่อยู่ใน Supabase redirect allow-list · Custom SMTP ยังไม่ตั้ง

---

### 2026-12-04 — Phase 3: Inventory Foundation — วิเคราะห์เท่านั้น (Analysis Only)

- **ประเภท:** เอกสาร / วิเคราะห์
- **สถานะ:** ⏳ (รออนุมัติ D1–D9 ก่อน implement)
- **ไฟล์ที่เพิ่ม:** `docs/phase3-inventory-analysis.md` (เอกสารวิเคราะห์ + ข้อเสนอ)
- **ไม่แก้:** ฐานข้อมูล (ไม่มี SQL ถูก apply / ไม่มี migration) · `src/**` (ไม่เขียนโค้ด) · `README.md` · ไม่ commit
- **สิ่งที่ตรวจ (ข้อมูลจริงจาก Supabase):**
  - ตาราง `public`: `notes`(2) · `profiles`(19) · `roles`(8) · `user_roles`(5) — **ไม่มีตาราง inventory**
  - ฟังก์ชัน 10 ตัว (`current_role_level` · `has_role_level` · `is_owner` · `is_staff` · `admin_set/revoke_user_role` · `check_username_available` · `handle_new_user` · `on_profile_created_grant_user` · `touch_profiles_updated_at`)
  - buckets: `avatars` (5 MB) · `covers` (10 MB) · policies 13 รายการ
  - ⚠️ `notes` ให้ `anon` มี INSERT/UPDATE/DELETE (พบระหว่างตรวจ — ยังไม่แก้)
- **ข้อเสนอ (สรุป):** 3 ตาราง `item_definitions` / `inventory_items` / `inventory_events` + 5 RPC (grant/consume/equip/revoke/quantity) · RLS read-own · ปิด write ตรง · revoke anon · ไม่เพิ่มใน Prisma · ไม่เปิด bucket ใหม่ใน V1
- **เฟส:** 3A (SQL) → 3B (read path + หน้า `/dashboard/inventory`) → 3C (consume/equip) → 3D (admin grant, ถ้าต้องการ) → 3E (wallet/purchase, อนาคต)
- **ค้าง:** รอผู้ใช้ยืนยัน D1–D9 (ความหมายของ Inventory · stack vs instance · ledger · anon read · equip · zod · ที่วาง data access · Prisma · รูปไอเทม)


---

### 2026-12-04 — Phase 3A เตรียมไฟล์: Inventory SQL + แผน 7 ฉบับ + Dry Run ผ่าน (ยังไม่ apply)

- **ประเภท:** เพิ่ม (เอกสาร + SQL draft) / ทดสอบ
- **สถานะ:** ⏳ รออนุมัติ apply
- **อนุมัติจากผู้ใช้:** D1–D9 ครบ + เพิ่มคอลัมน์ `icon_url`, `sort_order` ใน `item_definitions` · ตรวจ security ของ `notes` · ต้องผ่าน dry run ก่อน
- **ไฟล์ที่เพิ่ม:**
  - `docs/sql/20261204-inventory-3a-up.sql` — 3 ตาราง (`item_definitions` 16 คอลัมน์ รวม icon_url/sort_order · `inventory_items` · `inventory_events`) + trigger `updated_at` + 5 ฟังก์ชัน (`inventory_quantity/grant/consume/set_equipped/revoke`) + RLS 3 policies + revoke/grant + seed 6 ของขวัญ
  - `docs/sql/20261204-inventory-3a-down.sql` — idempotent (`drop … if exists`)
  - `docs/phase3-inventory-3a-plan.md` — Backup / Verification / Rollback / Security Review / RLS Design / RPC Design / Seed Item Plan + Dry Run results
- **ไม่ทำ:** ไม่ apply SQL · ไม่แก้ DB จริง · ไม่เขียนโค้ด `src/**` · ไม่ commit · ไม่ push · ไม่แก้ README
- **ผลทดสอบ (Dry Run บน Supabase จริง, ทั้งหมดใน transaction + rollback):**
  - V1–V5: seed 6 · RLS `t` ทั้ง 3 · policies 3 (SELECT→authenticated) · grants: `authenticated` = SELECT เท่านั้น ไม่มี `anon` · function ACL: RPC = authenticated+service_role, helper/trigger fn = postgres+service_role
  - R1 grant → quantity 2 · R2 RLS เห็นของตัวเอง 1 / ของคนอื่น 0 · R3 consume `usable=false` → `ITEM_NOT_USABLE` · R4 equip ตัวใหม่ถอดตัวเก่าอัตโนมัติ · R5 non-staff grant → `FORBIDDEN` (42501) · R6 insert ตรงถูกปฏิเสธ · R7 update ledger ถูกปฏิเสธ · R8 anon อ่านถูกปฏิเสธ · R9 revoke → แถวถูกลบ · R10 `ledger_sum = owned_qty = 1`
  - Idempotency: `up.sql` ซ้ำไม่ error · `down.sql` → ตาราง/ฟังก์ชัน/policy = 0 · `up.sql` ใหม่หลัง down สร้างได้ (6 items)
  - หลัง rollback: DB จริงยังมี 4 ตารางเดิม (`notes/profiles/roles/user_roles`) และ `inventory%` functions = 0
- **สิ่งที่ dry run ตรวจพบและแก้แล้ว:** trigger function `inventory_touch_updated_at` มี `EXECUTE` ให้ PUBLIC/anon/authenticated (default ของ Postgres) → เพิ่ม revoke แล้ว dry run รอบ 2 ยืนยัน ACL เหลือ postgres + service_role
- **ผลตรวจ `notes` (ตามคำสั่ง — ยังไม่แก้):** RLS เปิด + policy SELECT ตัวเดียว (anon) · แต่ grant ให้ `anon`/`authenticated` = ALL (รวม TRUNCATE/TRIGGER/REFERENCES) → anon เขียนไม่ผ่านเพราะ RLS บล็อก แต่ถือว่ากว้างเกิน least privilege; เสนอ `revoke all … ; grant select …` (ต้องอนุมัติแยก ยังไม่รัน)
- **ค้าง / ความเสี่ยง:** ต้องรัน `pg_dump` ตาม Backup Plan ก่อน apply · `notes` hardening ยังไม่อนุมัติ · ยังไม่มี wallet (ซื้อของ = Phase 3E) · V1 ไม่รองรับไอเทม non-stackable · equip ไม่เขียน ledger (ตามที่ออกแบบ)

---


### 2026-12-04 — Phase 3A Review Round #1: metadata · amendment A1 · Item Canon · Notes Plan · Final Checklist

- **ประเภท:** เอกสาร / review (ไม่มีการแก้ DB หรือโค้ด)
- **สถานะ:** ⏳ รออนุมัติ (amend A1 / notes hardening / apply 3A)
- **ไฟล์ที่เพิ่ม:**
  - `docs/inventory-item-canon.md` — canon ของไอเทม (code/category/rarity/ภาพ/metadata/lifecycle/UI/template)
  - `docs/notes-security-hardening-plan.md` — แผนปิดสิทธิ์ `notes` (findings · risk · SQL · verification · rollback)
  - `docs/phase3-inventory-3a-review-round.md` — ผลตรวจ metadata · amendment A1 · Final Apply Checklist · abort/rollback trigger
- **ผลตรวจ `inventory_events.metadata`:** **มีอยู่แล้ว** (`20261204-inventory-3a-up.sql` บรรทัด 106: `metadata jsonb not null default '{}'`) — แต่ RPC `inventory_grant/consume/revoke` ไม่ได้ส่งค่า → ทุกแถวเป็น `{}`
- **ข้อเสนอ amendment A1:** เพิ่ม `p_metadata jsonb default '{}'` ให้ 3 RPC + เขียน `qty_before`/`qty_after` อัตโนมัติ · ต้อง `drop function` เวอร์ชันเดิมก่อน (signature เปลี่ยน) แล้ว grant ใหม่ · แนะนำ **แก้ `up.sql` ก่อน apply** เพราะ 3A ยังไม่ apply (ไม่ต้องมี migration ซ้อน) · ต้องอัปเดต `down.sql` + plan §6.1 ด้วย
- **สรุป Notes:** RLS เปิด + policy SELECT ตัวเดียว · `anon`/`authenticated` ได้ ALL (รวม TRUNCATE) จาก default privileges · anon เขียนไม่ผ่านเพราะ RLS · เสนอ `revoke all` + `grant select` (ยังไม่สร้างไฟล์/ไม่ apply)
- **ไม่ทำ:** ไม่ apply · ไม่แก้ DB · ไม่แตะ `src/**` · ไม่ commit · ไม่ push · ไม่แก้ README
- **ค้าง:** รออนุมัติ A1 (แก้ up.sql หรือแยก amendment) · รออนุมัติ notes hardening · รอคำสั่ง apply 3A ตาม Final Checklist §5

---


### 2026-12-04 — Phase 3A: A1 (metadata) implement + Dry Run ใหม่ทั้ง 3 ชุด — ผ่าน (ยังไม่ apply)

- **ประเภท:** แก้ SQL draft / เอกสาร / ทดสอบ
- **สถานะ:** ⏳ พร้อม apply (รอคำสั่ง)
- **อนุมัติ:** ผู้ใช้สั่ง "อนุมัติ A1" + กำหนด metadata convention = `source` · `event` · `campaign` · `zone` · `reason`
- **ไฟล์ที่แก้:**
  - `docs/sql/20261204-inventory-3a-up.sql` (643 บรรทัด) — เพิ่ม `p_metadata jsonb default '{}'` ให้ `inventory_grant` (7 args) · `inventory_consume` (3 args) · `inventory_revoke` (5 args) · `drop function if exists` legacy signature ก่อนสร้างใหม่ · ตรวจ `INVALID_METADATA` / `INVALID_METADATA_KEYS` (22023) · เติม `qty_before`/`qty_after` อัตโนมัติ · CHECK 4 ตัวบน `inventory_events.metadata` (`_object` / `_keys` / `_types` / `_len` ≤ 4 KB) · revoke+grant ตาม signature ใหม่
  - `docs/sql/20261204-inventory-3a-down.sql` (42 บรรทัด) — drop ทั้ง signature ใหม่ (jsonb) และ legacy (6/2/4 args)
  - `docs/phase3-inventory-3a-plan.md` — §0.1 ผล dry run A1 · §2.2.1 (M1–M7) · §6.1 RPC +`p_metadata` · §6.2 error codes · §6.2.1 metadata convention · §6.4 ตัวอย่าง · §8 checklist
  - `docs/inventory-item-canon.md` — §5.4 ตาราง ledger metadata convention (5 คีย์ + 2 system keys)
  - `docs/phase3-inventory-3a-review-round.md` — §8 บันทึกว่า A1 อนุมัติ + implement + signature สุดท้าย
- **Dry Run ใหม่ทั้งหมด (Supabase, transaction + rollback):**
  - ชุด 1 `_dryrun-supabase.sql` → `DR1_EXIT=0` (R1–R10 ผ่าน · ledger_sum = owned_qty = 1)
  - ชุด 2 `_dryrun2-supabase.sql` → `DR2_EXIT=0` (up ซ้ำ idempotent · down → 0 · up ใหม่ได้ 6 items)
  - ชุด 3 `_dryrun3-supabase.sql` (ใหม่) → `DR3_EXIT=0`:
    - metadata constraints 4 ตัว · RPC signature มี `jsonb` ครบ · ACL helper/trigger ไม่มี PUBLIC/anon
    - grant: `{source:admin,event:e2e-run,campaign:phase3a,zone:th,reason:"dry run",qty_before:0,qty_after:2}`
    - consume: `{source:user,event:use-one,reason:"ทดสอบ consume",qty_before:3,qty_after:2}`
    - revoke: `qty_before 2 → qty_after 0` (แถวถูกลบ) · `ledger_sum = owned_qty = 2`
    - negative: `INVALID_METADATA_KEYS` (22023) · `check_violation` (23514) ×2 (`_types`, `_len`) · `INSUFFICIENT_QUANTITY`
    - security: cross-user 0 แถว · non-staff `FORBIDDEN` · insert/update ตรงถูกปฏิเสธ · anon ถูกปฏิเสธ
  - หลัง rollback: DB จริงยัง **4 ตาราง** · `inventory%` functions = **0**
- **ไม่ทำ:** ไม่ apply · ไม่แก้ DB จริง · ไม่แตะ `src/**` · ไม่ commit · ไม่ push · ไม่แก้ README
- **หมายเหตุ (WARNING):** echo label ใน `_dryrun2` เขียน "functions=5" แต่ค่านับจริงเป็น 6 (5 ฟังก์ชัน + trigger function) — ตัวเลขจริงถูกต้อง เป็นเพียงข้อความ label
- **ค้าง:** รอคำสั่ง "อนุมัติ apply 3A" → ทำตาม Final Checklist (backup → dry run ซ้ำ → apply → verify → regression → work-log)

---


### 2026-12-04 — Phase 3A Review Round #2: Canon Alignment (World & Inventory Canon V1.1) — REVIEW ONLY

- **ประเภท:** เอกสาร / review (ไม่มีการแก้ SQL · ไม่แก้ DB · ไม่ commit · ไม่ push)
- **สถานะ:** ⏳ รออนุมัติ A2/A5/A4
- **คำสั่งผู้ใช้:** ห้าม apply SQL · ห้ามแก้ DB · ห้าม commit/push · ห้าม apply migration · review + adjustment only
- **BLOCKER ที่พบ:**
  - **B1** ไม่พบไฟล์ `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` ในรีโป (ค้นทั้ง workspace) → ยืนยัน alignment แบบเต็มไม่ได้ ใช้รายการ category ที่ผู้ใช้ระบุใน TASK 3 เป็นตัวแทน
  - **B2** category ใน SQL (`up.sql:57-58` = 6 หมวด gift/badge/collectible/novel/music/consumable) ไม่ตรง canon (14 หมวด) → ต้องแก้ CHECK ก่อน apply ถ้าต้องรองรับ canon (A2)
- **ไฟล์ที่เพิ่ม:** `docs/inventory-3a-amendment.md` (425 บรรทัด) — Schema Review · events metadata Review · Category Review · Seed 20 · Notes Security (risk/least-privilege/plan/migration draft) · World Compatibility · Amendment Plan (A2/A3/A4/A5/A6) · Final Apply Checklist + Score
- **ผลสรุปตาม TASK:**
  - T1: `world_placeable`/`housing_placeable`/`farm_placeable`/`pet_type`/`growth_stage_count` → **ไม่เพิ่มตอนนี้** (เป็นโดเมน World) · `metadata` มีแล้ว ใช้ namespaced keys ชั่วคราว
  - T2: `inventory_events.metadata` **มีอยู่แล้ว** (A1) + CHECK 4 ตัว · ตัวอย่าง `event/campaign/zone` ผ่าน convention · ข้อจำกัด: allow-list แข็ง (A3 ถ้าจะขยาย)
  - T3: แนะนำ **9 หมวด** = gift/badge/collectible/consumable/novel/music/title/ticket/avatar · **housing/land/furniture/pet/farming แยกโดเมน World** · currency → Wallet · special → ไม่ใช้
  - T4: seed **20** = Gifts 9 · Badges 3 · Collectibles 5 · Consumables 3 (1 รายการรอ art)
  - T5: notes = anon/authenticated ได้ ALL (รวม TRUNCATE) · RLS กันการเขียน · แผน revoke→grant select + migration draft (ไม่สร้างไฟล์/ไม่ apply)
  - T6: migration ที่อาจต้องทำภายหลัง = instance model · world tables · wallet · marketplace · metadata keys · currency
  - T7: แผน amendment A2 (category) → A5 (seed 20) → dry run → apply → A4 (notes) → A3 (metadata keys)
  - T8: Final Apply Score = **27 PASS / 12 WARNING / 2 BLOCKER** → Canon Alignment ≈ **66%** (คาด ≈ 95% หลัง A2+A5+A4)
- **ยืนยันไม่มีการเปลี่ยนแปลงระบบ:** `up.sql` 643 บรรทัด (เท่าเดิม) · `down.sql` 42 บรรทัด (เท่าเดิม) · DB จริง 4 ตาราง · `inventory%` functions = 0 · ไม่แตะ `src/**`
- **ค้าง:** รอผู้ใช้ (1) ให้ไฟล์ canon V1.1 (2) อนุมัติ A2 + A5 (3) อนุมัติ A4 (notes)

---


### 2026-12-04 — Phase 3A: A2 + A4 + A5 อนุมัติและ implement + Dry Run ใหม่ 4 ชุด — ผ่าน (ยังไม่ apply)

- **ประเภท:** แก้ SQL draft / เพิ่มไฟล์ SQL ใหม่ / เอกสาร / ทดสอบ
- **สถานะ:** ⏳ พร้อม apply (รอคำสั่ง) — BLOCKER เหลือ 1 = ไฟล์ canon V1.1 ไม่มีในรีโป
- **อนุมัติ:** ผู้ใช้ "อนุมัติ A2 A5 A4"
- **สิ่งที่แก้:**
  - **A2** `docs/sql/20261204-inventory-3a-up.sql` → `item_definitions_category_check` = **9 หมวด** (`gift, badge, collectible, consumable, novel, music, title, ticket, avatar`) · comment ระบุ world domain แยก + `currency`→Wallet + `special` ไม่ใช้
  - **A5** `up.sql` §12 → seed **6 → 20 รายการ** (Gifts 9: crown/dragon/fairy/flower/heart/star/birthday/founder/welcome · Badges 3: owner/verified/early_member (max_stack 1) · Collectibles 5: founder_coin/divine_crystal/scene_dragon/scene_temple/scene_forest · Consumables 3: energy_potion/exp_potion/founder_blessing (usable=true)) · asset จริงจาก `public/{gifts,badge,coin,item}` · 1 รายการรอ art (`image_url = null`)
  - **A4** ไฟล์ใหม่ `docs/sql/20261204-notes-hardening-up.sql` (42 บรรทัด) + `-down.sql` (20) → `revoke all on public.notes from anon, authenticated` + `grant select` · down คืนสิทธิ์เดิม
  - `docs/sql/20261204-inventory-3a-down.sql` (47) → header ระบุ A1/A2/A5 + ชี้ A4 แยกไฟล์
  - `docs/phase3-inventory-3a-plan.md` (486) → V1 = 20 · S1b/S1c · §7.1 ตาราง 20 รายการ · checklist 13–15
  - `docs/inventory-item-canon.md` (194) → §2 = 9 หมวด + §2.1 world excluded + §2.2 ไม่ใช้ · §5 เพิ่ม key `effect` · §8 seed 20
  - `docs/inventory-3a-amendment.md` (470) → §10 บันทึกสถานะ implement + dry run + scorecard ใหม่
- **Dry Run ใหม่ 4 ชุด (Supabase, transaction + rollback · ไม่ทิ้งอะไรใน DB):**
  - #1 `_dryrun1-v4.log` → `DR1_EXIT=0` · **20 items** · distribution gift 9(10–90) / badge 3(100–120) / collectible 5(200–240) / consumable 3(500–520) · R1–R10 ผ่าน · ledger_sum = owned_qty = 1 · POST NULL/0
  - #2 `_dryrun2-v4.log` → `DR2_EXIT=0` · up×2 = 20 items/3 policies/6 functions · down → 0 · re-up → 20
  - #3 `_dryrun3-v4.log` → `DR3_EXIT=0` · `pg_get_constraintdef` แสดง 9 ค่า · metadata constraints 4 ตัว · metadata 5 คีย์ + qty_before/qty_after · negative 3 เคส (INVALID_METADATA_KEYS / check_violation ×2) · ledger 2 = 2
  - #4 `_dryrun4-notes.log` → `DR4_EXIT=0` · baseline ALL → up = SELECT (anon/authenticated), postgres/service_role คง ALL · policy ไม่เปลี่ยน · anon อ่าน 3 แถว · insert/update/delete ถูกปฏิเสธ (42501) · down คืน ALL · up ซ้ำได้ · rollback แล้วสิทธิ์กลับเป็นค่าเดิม
- **ยืนยัน DB จริงไม่ถูกแก้:** `public` = 4 ตาราง · `inventory%` functions = 0 · `notes` grants ยังเป็น ALL (เหมือนก่อนทดสอบ)
- **Scorecard ใหม่:** **35 PASS / 6 WARNING / 1 BLOCKER** → Canon Alignment Score **83%** (จาก 66%)
- **BLOCKER คงเหลือ:** B1 = ไม่มีไฟล์ `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` ในรีโป (ยืนยัน alignment เต็มรูปแบบไม่ได้ · ใช้รายการ category ที่ผู้ใช้ระบุเป็นตัวแทน)
- **WARNING คงเหลือ:** staff ยังไม่มี policy อ่านของผู้อื่น · `equip` ไม่เขียน ledger · metadata allow-list แข็ง (A3) · instance model (furniture/pet) · currency ยังไม่ผูก wallet · 1 seed รอ art
- **ไม่ทำ:** ไม่ apply SQL ใด ๆ · ไม่แก้ DB · ไม่แตะ `src/**` · ไม่ commit · ไม่ push · ไม่แก้ README
- **ค้าง:** รอคำสั่ง "อนุมัติ apply 3A" (และถ้าต้องการ ปิด B1 ด้วยการยืนยัน canon)

---


### 2026-12-04 — ✅ Phase 3A APPLIED (Inventory + Notes Hardening) — ผ่านทุก Gate (ยังไม่ commit / push)

- **ประเภท:** Apply จริงบน Supabase (DDL) + Verification + Regression
- **สถานะ:** ✅ apply สำเร็จ · ยังไม่ commit · ยังไม่ push
- **อนุมัติ:** ผู้ใช้ยืนยัน Canon V1.1 → ปิด B1 · สั่ง "Phase 3A Apply ตาม Final Checklist"
- **Gate 0 (Preflight):** `item_definitions = NULL` · `current_role_level()` มีอยู่ · `public` = 4 ตาราง ✅
- **Backup:** `backups/pre-inventory-3a-20261204-042538.dump` (24.1 KB · CUSTOM · TOC 52 entries · server 17.12 / client 18.4) + `.catalog.txt` snapshot ✅
- **Dry Run ซ้ำ 4 ชุด:** `DRY1..DRY4 = 0` (สคริปต์เดิม · transaction + rollback) ✅
- **Apply Inventory:** `psql --single-transaction -f docs/sql/20261204-inventory-3a-up.sql` → **exit 0** · `INSERT 0 20` (log: `backups/inventory-3a-apply-20261204-042538.log`) ✅
- **Apply Notes Hardening:** `docs/sql/20261204-notes-hardening-up.sql` → **exit 0** (`DO/REVOKE/GRANT`) ✅
- **Verification (read-only · S1–S6):**
  - S1 items = **20** · S1b gift 9 (10–90) / badge 3 (100–120) / collectible 5 (200–240) / consumable 3 (500–520) · S1c CHECK = **9 หมวด**
  - S2 RLS = `t` ทั้ง 3 · S3 policies = 3 (SELECT → authenticated)
  - S4 grants: `authenticated` = SELECT · **ไม่มี anon** · `service_role`/`postgres` = ALL
  - S5 ACL: RPC 4 = authenticated+service_role · `inventory_quantity`/`inventory_touch_updated_at` = postgres+service_role
  - S6 constraints = 23 (unique 2 · checks 17 · fkeys 4)
  - HN1 notes: anon/authenticated = **SELECT เท่านั้น** · HN7 policy = `public can read notes` (SELECT/anon) ไม่เปลี่ยน · HN2 notes 3 แถว
  - ตาราง public ทั้งหมด = **7** (`inventory_events` · `inventory_items` · `item_definitions` · `notes` · `profiles` · `roles` · `user_roles`)
- **Verification (functional · transaction + rollback — ไม่ทิ้งข้อมูล):**
  - grant 2 → consume 1 (เหลือ 1) → revoke 1 (เหลือ 0) · badge grant + equip/unequip · `MAX_STACK_EXCEEDED` (badge max 1)
  - RLS cross-user = 0 แถว · non-staff grant = `FORBIDDEN` · insert ตรง/update ledger = 42501 · anon อ่าน = 42501
  - ledger metadata ครบ (`event`/`qty_before`/`qty_after`) · reconcile **ledger_sum = owned_qty = 1**
  - notes: anon อ่าน 3 แถว · insert = 42501 (A4 ทำงาน)
  - หลัง rollback: `item_definitions = 20` · `inventory_items = 0` · `inventory_events = 0` ✅
- **Regression:**
  - REST (anon key): `GET /rest/v1/notes` = **200** (3 แถว) · `POST` = **401** (42501) · `PATCH` = **401** · `DELETE` = **401** · `GET item_definitions` = **401** · `GET inventory_items` = **401** · `rpc inventory_grant` = **401** (permission denied for function)
  - หน้าเว็บ (anon): `/` 200 · `/notes` 200 · `/login` 307→`/auth/login` · `/profile` 307 · `/dashboard` 307 · `/auth/login` 200
  - หน้าเว็บ (session จริง owner): `/profile` 200 · `/dashboard` 200 · `/notes` 200 · `GET /api/profile` 200 · `PATCH /api/profile` 200
  - G3 counts ไม่เปลี่ยน: `profiles=2` · `roles=3` · `user_roles=3` · `notes=3`
  - G4 storage: buckets `avatars` (5 MB) + `covers` (10 MB) · policies 8 ตัว ✅
- **Scorecard หลัง Apply:** **42 PASS / 0 BLOCKER** · ที่เหลือเป็น WARNING ที่ตั้งใจเลื่อน (staff read policy · equip ไม่เขียน ledger · metadata allow-list · instance model · currency/wallet · 1 seed รอ art) → **Canon Alignment ≈ 95%**
- **ไม่ทำ:** ไม่ commit · ไม่ push · ไม่แก้ `src/**` · ไม่แก้ README
- **ค้าง:** commit + push + deploy (รออนุมัติ) · เพิ่ม art `consumable_founder_blessing` · A3 (metadata keys) เมื่อมี wallet/world object

---


### 2026-12-04 — Phase 3A: ตรวจ Canon V1.1 หลัง apply → พบ rarity ไม่ครบ 7 ระดับ (BLOCKER) + A7 draft

- **ประเภท:** ตรวจสอบ / เอกสาร (ไม่มี DDL ใหม่)
- **สถานะ:** ⛔ BLOCKER 1 ข้อ (rarity) — รออนุมัติ A7
- **ที่มา:** ไฟล์ `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` (1,156 บรรทัด) ปรากฏในรีโปหลังอนุมัติ apply → ตรวจเทียบกับของที่ apply จริง
- **ผลตรวจ (ตรงกัน ✅):**
  - §12 ตาราง 3 ตัว (`item_definitions`/`inventory_items`/`inventory_events`)
  - §13 Category 9 หมวด ตรงทุกค่า · Excluded 6 (housing/land/pet/furniture/farming/currency) ไม่อยู่ใน CHECK
  - §15 currency → Wallet (ไม่เก็บใน inventory)
  - §16 item canon rules (code/name/category/rarity/icon_url/sort_order · immutable code · retired ไม่ลบ)
  - §17 Seed 20 `code` ตรงทุกตัว (gift 9 / badge 3 / collectible 5 / consumable 3)
  - §23 World/Economy tables แยกโดเมน (ยังไม่สร้าง)
  - §24 Roadmap: 3A = Inventory Foundation ✅
- **BLOCKER ใหม่ (B4):** §14 Item Rarity = **7 ระดับ** (common, uncommon, rare, epic, legendary, mythic, divine)
  - DB จริง (apply แล้ว): `CHECK (rarity = ANY (ARRAY['common','rare','epic','legendary']))` → ขาด 3 ค่า
  - ผลกระทบ: ไอเทม rarity `uncommon`/`mythic`/`divine` insert ไม่ได้ (23514) — seed ปัจจุบันไม่กระทบ
- **WARNING ใหม่ (W7):** §25 Rule 3 "Furniture must exist in Inventory before placement" ขัดกับ §13 ที่ exclude `furniture` ออกจาก category → ต้องตีความ (เช่น `collectible` + `metadata.domain="furniture"`)
- **ไฟล์ที่เพิ่ม (draft · ยังไม่ apply):**
  - `docs/sql/20261204-inventory-rarity-a7-up.sql` (CHECK 7 ค่า)
  - `docs/sql/20261204-inventory-rarity-a7-down.sql` (ย้อน 4 ค่า)
  - `docs/inventory-3a-amendment.md` §12 (ผลตรวจ canon + A7 + scorecard)
- **ยืนยันสถานะ DB (ไม่เปลี่ยนจากการตรวจ):** `category_check` = 9 ค่า · `rarity_check` = 4 ค่า · `item_definitions` 20 แถว · `inventory_items`/`inventory_events` = 0
- **ไม่ทำ:** ไม่ apply A7 · ไม่ commit · ไม่ push · ไม่แตะ `src/**`
- **ค้าง:** รออนุมัติ A7 (rarity 7 ระดับ) + ตีความ Rule 3 (furniture)

---


### 2026-12-04 — ✅ A7 APPLIED (rarity 7 ระดับ) + Canon §25 Rule 3 wording updated — ผ่านทุกข้อ (ยังไม่ commit/push)

- **ประเภท:** Apply (DDL) + เอกสาร + Regression
- **สถานะ:** ✅ apply สำเร็จ · BLOCKER = 0 · ยังไม่ commit · ยังไม่ push
- **อนุมัติ:** ผู้ใช้ "อนุมัติ A7" + สั่ง update canon wording (furniture placement)
- **Backup ก่อน DDL:** `backups/pre-a7-20261204-043707.dump` (57.6 KB)
- **Apply:** `psql --single-transaction -f docs/sql/20261204-inventory-rarity-a7-up.sql` → **exit 0** (`ALTER TABLE` ×2) · log `backups/inventory-a7-apply-20261204-043707.log`
- **Verify constraint:**
  - `item_definitions_rarity_check` = `CHECK (rarity = ANY (ARRAY['common','uncommon','rare','epic','legendary','mythic','divine']))` ✅ (7 ค่า ตรง Canon §14)
  - `item_definitions_category_check` ยัง 9 ค่า (ไม่ถูกกระทบ) ✅
- **Verify existing seed items:**
  - items = **20** · distribution: legendary 4 · epic 4 · rare 7 · common 5
  - `rows_outside_canon = 0` (ทุกค่าเป็น subset ของ 7 ระดับ)
  - positive test: insert `uncommon`/`mythic`/`divine` ผ่าน (3 แถว) แล้ว rollback
  - negative test: `rarity='nonsense'` → `check_violation` 23514
  - RPC `inventory_grant` กับไอเทม rarity `divine` → quantity 1 (แล้ว rollback)
  - หลัง rollback: items = 20 · `qa_%` = 0 · owned/events = 0
- **Regression:**
  - REST anon: `notes` 200 · `item_definitions` 401 · `inventory_items` 401
  - หน้าเว็บ anon: `/` 200 · `/notes` 200 · `/login` 307 · `/profile` 307 · `/dashboard` 307 · `/auth/login` 200
  - session จริง: `/profile` 200 · `/dashboard` 200 · `/notes` 200 · `GET /api/profile` 200 · `PATCH /api/profile` 200
- **Canon wording update:** `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` §25 Rule 3
  - เพิ่ม Clarification (2026-12-04): item definition → `item_definitions` · ownership → `inventory_items` · placement → `player_buildings`/`world_objects` · ต้องใช้ 1 ใน 9 category + `metadata.domain="furniture"` · ถอดวางต้องคืนของเข้า inventory (ไม่ซ้ำ)
  - ลบบรรทัดเสีย `--tures` (code fence แตก) และจัด fence ให้ถูกต้อง
  - sync: `docs/inventory-item-canon.md` §2.1 (furniture) + `docs/inventory-3a-amendment.md` §13
- **สถานะ DB หลังงาน:** public = 7 ตาราง · `item_definitions` = 20 · `inventory_items` = 0 · `inventory_events` = 0
- **ไม่ทำ:** ไม่ commit · ไม่ push · ไม่ deploy · ไม่แตะ `src/**`
- **ค้าง:** 6 WARNING ที่ตั้งใจเลื่อน (staff read policy · equip ledger · metadata keys A3 · instance model · wallet/currency · art 1 รายการ) · รออนุมัติ commit+push+deploy

---


### 2026-12-04 — Phase 3B: Inventory UI — วิเคราะห์ + แผน (ยังไม่เขียนโค้ด) — รออนุมัติ

- **ประเภท:** เอกสาร / วิเคราะห์-วางแผน (ไม่มีการแก้โค้ด/DB)
- **สถานะ:** ⏳ รออนุมัติแผน
- **เอกสารที่อ่าน:** `README.md` · `PROJECT_CANON.md` · `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` (§12–§17, §23–§25) · `docs/inventory-item-canon.md` · `AGENTS.md` · `.agents/skills/prompt/CLINE_MASTER.md`
  - ⚠️ **`CLINE_RULES.md` ไม่มีในรีโป** → ใช้ `CLINE_MASTER.md` + `AI_RULES.md` + `AI_AGENT_RULES.md` แทน
  - ⚠️ `README.md` ยังไม่บันทึก Phase 2D/3A (ห้ามแก้เองตามกฎข้อ 2)
- **ไฟล์ที่เพิ่ม:** `docs/phase3b-inventory-ui-plan.md` (407 บรรทัด) — Analysis · Feature Plan (11 ข้อ) · Technical Plan · UI/UX · DB/Security/Deploy Impact · Testing (T1–T13) · Files · Risks · Decisions D3B-1..7 · Validation · Next Step
- **สรุปแผน:**
  - route `/dashboard/inventory` (server component + `<Suspense>` + `InventorySkeleton`) → `InventoryBrowser` (client เดียว) ทำ tabs/search/filter/sort/modal
  - data access ใหม่ `src/lib/supabase/inventory.ts` (read-only, join `item_definitions!inner`, ใช้ RLS + `.eq("user_id")`)
  - types ใหม่ `src/types/inventory.ts` (9 categories · 7 rarities · sort keys · rarity styles จาก token เดิม)
  - UI 13 ไฟล์ใหม่ใน `src/components/inventory/*` + แก้ `DashboardLayout` (nav) · `icons.tsx` (GiftIcon) · `QuickActions` (ถ้าอนุมัติ)
  - **ไม่มี** ตาราง/schema/RLS/RPC/API route ใหม่ · **ไม่มี** mutation (Use/Equip = disabled ใน 3B → 3C)
- **Decisions ที่รออนุมัติ:** D3B-1 client-side filter · D3B-2 `@base-ui/react/dialog` · D3B-3 actions disabled · D3B-4 nav+QuickActions · D3B-5 local state · D3B-6 metadata ทั้งหมด · D3B-7 grant ตัวอย่าง 6 ไอเทมเพื่อ QA
- **ไม่ทำ:** ไม่เขียน `src/**` · ไม่แก้ DB · ไม่ commit · ไม่ push
- **ค้าง:** รอ `อนุมัติแผน 3B`

---


### 2026-12-04 — Phase 3B: Inventory UI implement + QA ผ่าน (ยังไม่ commit / ไม่ push)

- **ประเภท:** เพิ่มฟีเจอร์ (UI) — read-only ตามขอบเขต 3B
- **สถานะ:** 🧪 รอผู้ใช้ยืนยัน (ผ่าน acceptance checklist 23 ข้อแล้วในระดับ QA)
- **อนุมัติ:** ผู้ใช้ส่ง acceptance checklist 23 ข้อ (ใช้ค่าแนะนำ D3B-1…D3B-7)
- **Route:** `/dashboard/inventory` (◐ Partial Prerender)
- **ไฟล์ใหม่ (13):** `src/types/inventory.ts` · `src/lib/supabase/inventory.ts` · `src/app/dashboard/inventory/{page,loading,error}.tsx` · `src/components/inventory/{InventoryBrowser,InventoryTabs,InventoryToolbar,InventoryGrid,InventoryCard,InventoryDetailDialog,InventoryEmptyState,InventoryErrorState,InventorySkeleton,RarityBadge}.tsx`
- **ไฟล์แก้ (3):** `DashboardLayout.tsx` (+เมนู Inventory) · `ui/icons.tsx` (+GiftIcon) · `QuickActions.tsx` (+`soon` flag + Inventory "New")
- **ไม่แตะ:** DB schema · RLS · RPC · ledger · `src/app/api/**` · `README.md`
- **ผลทดสอบ (รันจริง):**
  - `npm run verify` = **0** (3 รอบ: ก่อนปรับ, หลังปรับ metadata fallback, final หลังลบ preview page)
  - route: anon **307** · session **200**
  - tabs 10 ตัว · tab Gifts 6→**2** · search "crown" → **1** · rarity legendary → **3**
  - sort: name-asc → Crown · name-desc → Welcome Gift · quantity → Energy Potion · rarity → Crown
  - modal: เปิดได้ · ฟิลด์ครบ (code/category/rarity/quantity/usable/stackable/tradable/acquired/created/updated/metadata) · ปุ่ม "View only" disabled · **Esc ปิดได้**
  - empty state: แท็บ Novels → "No items found." + ปุ่มล้างตัวกรอง → กลับมา 6 การ์ด
  - loading: streamed HTML มี `animate-pulse` + "กำลังโหลดคลังไอเทม…"
  - error state: `role="alert"` + ข้อความ + ปุ่ม "ลองอีกครั้ง" (ทดสอบผ่านหน้า preview ชั่วคราว ลบทิ้งแล้ว)
  - responsive: 1440 = 5 คอลัมน์ · 768 = 4 · 390 = 2 · ไม่มี horizontal overflow ทั้ง 3 ขนาด
  - DB integrity: 7 ตาราง · 3 policies · 6 functions · 26 constraints · `authenticated`=SELECT (ไม่มี anon) · RLS เปิดครบ
  - inventory data: 20 definitions · 6 owned · 6 events · **ledger_sum 8 = owned_qty 8** · ตารางอื่นเท่าเดิม (profiles 2 / roles 3 / user_roles 3 / notes 3)
- **Screenshots:** `docs/screenshots/inventory-{desktop,tablet,mobile,modal,error-state}.png`
- **WARNING:** demo data 6 ไอเทมยังอยู่ในคลัง owner (D3B-7a) · `error.tsx` route boundary ยังไม่ถูก fault-inject · URL state ยังไม่ sync · client-side filter (ต้องมี pagination เมื่อข้อมูลโต) · Use/Equip disabled (3C)
- **ค้าง:** commit + push + deploy (รออนุมัติ) · Phase 3C = mutations (use/equip) + World Foundation ตาม canon §24

---


### 2026-12-04 — Phase 3C.1: Cross-Canon Alignment (F1/F2/F3/F6) — เอกสารเท่านั้น

- **ประเภท:** เอกสาร / review (ไม่แตะ code · SQL · DB)
- **สถานะ:** ⏳ รออนุมัติ D3C-1..D3C-9 + A8
- **อนุมัติจากผู้ใช้:** F1 · F2 · F3 · F6
- **ที่มา:** อ่าน 4 เอกสารร่วมกัน — `PHASE_3C_ACTIONS_PLAN.md` (957 บรรทัด) · `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` (1,156) · `inventory-item-canon.md` (194) · `phase3b-inventory-ui-plan.md` (481)
- **ไฟล์ที่แก้:**
  - `docs/inventory-item-canon.md` — §3 Rarity **4 → 7 ระดับ** (common/uncommon/rare/epic/legendary/mythic/divine + token สี) · §5 เพิ่ม key `domain` (`furniture`/`farming`/`pet`/`world`) · §7 equip = **badge/title/avatar** (เดิมเขียน gift/badge) · อัปเดตสถานะหัวไฟล์เป็น "ใช้งานจริง commit 1e58c8a"
  - `docs/PHASE_3C_1_ARCHITECTURE_REVIEW.md` — เพิ่ม §11 แถว 3C.6 (Action History) · **§14 Cross-Canon Gaps**: F4 farming→inventory mapping · F5 world save (localStorage) vs inventory (Supabase) = BLOCKER ของ 3D · F6 Action History (RLS พร้อม) · **§15 D3C-9** · §16 Next Step (D3C-1..9)
- **Findings สรุป:**
  - F1 item canon แสดง rarity 4 ระดับ (ตกหล่น 3 ค่า) — แก้แล้ว
  - F2 item canon ระบุ equip = gift/badge — แก้เป็น badge/title/avatar
  - F3 `metadata.domain` ไม่ได้อยู่ในรายการ key ที่อนุญาต — เพิ่มแล้ว (item metadata ไม่มี CHECK → ไม่ต้อง migration)
  - F4 ผลผลิต farming ต้อง map เป็น `consumable`/`collectible` + `domain="farming"` (ตัดสินก่อน 3D)
  - F5 canon §18–20 ใช้ localStorage สำหรับ world แต่ inventory อยู่ Supabase → เสี่ยง place โดยไม่มีของ/ข้ามอุปกรณ์; แนะนำย้าย world state ไป server ก่อน 3D (ไม่กระทบ 3C)
  - F6 Action History อยู่ใน scope แผน §3 และ RLS อ่าน events ของตัวเองได้แล้ว → เสนอ 3C.6 (D3C-9a)
- **ตรวจความสอดคล้องที่ผ่าน:** 9 categories · 20 seed codes · currency→Wallet · world assets แยกโดเมน · item rules · ledger metadata convention · zone names canon (≤40 chars) ใช้กับ ledger `zone` ได้ทุกค่า
- **ไม่ทำ:** ไม่แก้ code/SQL/DB · ไม่ commit · ไม่ push · ไม่แก้ `docs/PHASE_3C_ACTIONS_PLAN.md` ของผู้ใช้
- **ค้าง:** รออนุมัติ `D3C-1..D3C-9` + `A8` → เริ่ม 3C.3 (SQL A8 draft → dry run → apply)

---


### 2026-12-04 — Phase 3C.3: A8 Draft + Dry Run ผ่าน (ยังไม่ apply / commit / push)

- **ประเภท:** SQL draft + เอกสาร + dry run (transaction + rollback)
- **สถานะ:** ⏳ รออนุมัติ apply A8
- **อนุมัติ:** D3C-1..D3C-9 + A8
- **ไฟล์ที่สร้าง (4):**
  - `docs/sql/20261204-inventory-a8-equip-ledger-up.sql` (165 บรรทัด) — ผ่อน CHECK `delta`/`reason` + `create or replace inventory_set_equipped` (ledger equip/unequip delta 0, auto-unequip log, idempotent, ไม่รับ p_metadata จาก client)
  - `docs/sql/20261204-inventory-a8-equip-ledger-down.sql` (97) — คืน CHECK เดิม + RPC เดิม (⚠️ ต้องลบ ledger equip/unequip ก่อน)
  - `docs/PHASE_3C_3_ARCHITECTURE_DRAFT.md` (175) — Architecture / RPC Draft / API Draft (zod + error mapping) / UI Draft / Migration Draft / ไฟล์ที่จะสร้างใน 3C.4
  - `docs/PHASE_3C_3_TEST_AND_DRYRUN_PLAN.md` (145) — Dry Run Plan (D1–D7) · Test Plan (T1–T27) · Acceptance Criteria · หลักฐานที่ต้องส่ง
- **Dry Run (รันจริงบน Supabase · transaction + rollback · ไม่มีการเปลี่ยนแปลงถาวร):**
  - `DRYRUN_EXIT=0` · backup ก่อนรัน `backups/pre-a8-20261204-064751.dump` (58.5 KB)
  - D4: `delta_check = (delta <> 0 OR reason in ('equip','unequip'))` · `reason_check` = 8 ค่า
  - D5: `inventory_set_equipped` มี **1 เวอร์ชัน** (ไม่เกิด overload)
  - R1 equip → ledger 1 แถว `reason=equip`, `delta=0`, `metadata={source:user, event:equip_item, qty_before:1, qty_after:1}`
  - R2 equip ซ้ำ → ไม่มี ledger เพิ่ม (idempotent)
  - R3 equip badge อีกชิ้น → auto-unequip ตัวเดิม (ledger `unequip` source=system event=auto_unequip) + ledger `equip`
  - R4 unequip → ledger `unequip` · R5 unequip ซ้ำ → ไม่เพิ่ม
  - R6/R7 → `ITEM_INACTIVE` / `ITEM_NOT_OWNED` ถูกปฏิเสธ
  - R8 ไม่มี session → `NOT_AUTHENTICATED`
  - R9 consume ยังทำงาน (3 → 2) · R10 reconcile `ledger_sum = owned_qty = 7`
  - R11/R12 → `check_violation` ทั้ง 2 เคส (delta=0 + reason=grant · reason แปลก)
  - POST (หลัง rollback): CHECK กลับเป็นค่าเดิม (6 reason / delta<>0) · `equip` rows = 0 · ข้อมูลจริง 6 owned / 6 events / 20 items (active 20)
- **บั๊กของ dry-run harness ที่เจอและแก้ (ไม่ใช่บั๊กของ RPC):**
  - ตั้ง `request.jwt.claims = {"sub":""}` → `auth.uid()` cast `''::uuid` error → เปลี่ยนเป็น claims ที่ไม่มี `sub`
  - รัน negative CHECK test ขณะ role = authenticated → `permission denied` (ถูกต้องตามดีไซน์) → `reset role` ก่อน
- **ไม่ทำ:** ไม่ apply A8 · ไม่แก้ DB ถาวร · ไม่แตะ `src/**` · ไม่ commit · ไม่ push
- **WARNING สำหรับ 3C.6:** ledger มีแถว `delta = 0` → UI Action History ต้องแสดง delta 0 ให้ถูก (ไม่ใช่ "-0")
- **ค้าง:** รออนุมัติ `apply A8` → 3C.4 implement → 3C.5 QA → 3C.6 Action History

---


### 2026-12-04 — แก้ Auth Logout Route, Register Sign-In Link และ OAuth/Magic Link Redirect

- **ประเภท:** แก้ไขบั๊ก (Auth flow & navigation)
- **สถานะ:** 🧪 รอผู้ใช้ทดลองใช้งานจริง (logout / OAuth / magic link runtime)
- **ไฟล์ที่เพิ่ม / แก้:**
  - เพิ่ม `apps/divaparadises-web/src/app/api/auth/logout/route.ts` — `POST /api/auth/logout` เรียก `supabase.auth.signOut()` (พร้อม fallback `scope: "local"`) และ redirect 303 ไป `/auth/login` รองรับฟอร์มใน `DashboardLayout.tsx`
  - แก้ `apps/divaparadises-web/src/components/auth/register-form.tsx` — เปลี่ยนลิงก์ `Sign In` จาก `/#login` เป็น `/auth/login`
  - แก้ `apps/divaparadises-web/src/components/auth/oauth-buttons.tsx` — ส่ง `?next=` (อ่านจาก `next`/`from` ผ่าน `safeNextPath`, default `/dashboard`) ไปกับ `/auth/callback`
  - แก้ `apps/divaparadises-web/src/components/auth/login-form.tsx` — ส่ง `?next=` (default `/dashboard`) ให้ Magic Link `emailRedirectTo`
  - แก้ `apps/divaparadises-web/src/proxy.ts` — ปรับคอมเมนต์ `/#login` ให้ตรงกับโค้ด `/auth/login`
- **ไม่แก้:** `README.md` · DB schema · RLS · `.env*` · ไม่ commit / push
- **ผลทดสอบ (รันจริง):** `npm run verify` (`db:validate` · `lint` · `build` · `tsc --noEmit`) ผ่าน exit code `0` (พบ route `ƒ /api/auth/logout`)
- **ค้าง / ความเสี่ยง:** ยังไม่ได้รันทดสอบ E2E runtime (กดปุ่ม Logout จาก `/dashboard` จริง และกด OAuth/Magic Link จริงบน browser)

---


## ✅ ทดลองผ่านแล้ว (รอคำสั่งบันทึก README)

> ยังไม่มีรายการ — รายการจะถูกย้ายมาจากหัวข้อ 🧪 เมื่อผู้ใช้ยืนยันว่าทดลองใช้งานผ่านแล้ว

---

## Template สำหรับบันทึกครั้งถัดไป

```markdown
### YYYY-MM-DD — <ชื่องาน>

- **ประเภท:** เพิ่ม / แก้ / ลบ / ทดลอง / เอกสาร
- **สถานะ:** 🧪 (เริ่มต้นเสมอ) → ✅ (เมื่อผู้ใช้ยืนยัน)
- **ไฟล์ที่เพิ่ม / แก้ / ลบ:**
- **ไม่แก้:** (ถ้ามีข้อห้าม)
- **ผลทดสอบ (รันจริง):** lint · tsc · build · runtime · manual
- **ค้าง / ความเสี่ยง:**
```

### 2026-12-08 � Canon+README review: recommend next planning sequence

- **??????:** ?????????/?????? (documentation only) � ??????????/SQL/??? apply/??? commit
- **?????:** ?? draft
- **???????????:** README � PROJECT_CANON � PROJECT_ENVIRONMENT_RULES � AI_RULES � CANON_DECISIONS � WORLD Canon V1.2 � ROLE_AND_CREATOR_CANON_V1 � inventory-item-canon � CREATOR_PLATFORM_MASTER_PLAN � Community Creator Canon � MASTER RULE � Content Engine V1 � N1.6/N1.9F � PROFILE_V2_PLAN � work-log
- **?????????????:** Identity+Inventory 3A/3B ? � Content Engine N1.8 ? � N1.9 dry-run PASS ??? apply ??? backup/PITR � ????? divaparadises.com/www ? � /novels|/music|/community|/about = 404
- **???????? (1 phase ??????????? MASTER RULE):** (0) hygiene optional � (1) ?????? backup ? apply N1.9 � (2) N1.10 Reader UI � (3) N1.11 Studio ???? 3C Inventory Actions � ???? Community/Creator ??????????? Moderation � ???? Wallet/World ??????? dependency
- **????:** ?????????????????????? + ?????? PITR � ??? push/deploy

### 2026-12-08 � N1.9G: Owner replaces PITR gate with GitHub backup

- **??????:** ?????? (owner decision) � ??? apply SQL / ??? DB change
- **?????:** ?? draft
- **??????:** ???????????????????????? Supabase backup/PITR ? ?????? GitHub ???
- **?????????:** ????? `docs/NOVELS_READER_N1_9G_GITHUB_BACKUP_GATE.md` � ?????? readiness ???? READY TO APPLY (conditional) � ?????? blocker PITR ?????????
- **????????????:** SQL up/down ??? `488bce6` + ?????? N1.9A�F ?? `origin/main` � sha256 ??? N1.9F freeze
- **????:** ?????? apply ??????????????????????? apply ?????? � bucket/N1.10 ????????
### 2026-12-08 — Novel Reader/Portal port (Flow → Next.js): ReaderStage + HomePortal search/filter

- **ประเภท:** code (frontend, Reader + HomePortal) — ไม่มี DB/SQL/migration/commit/push
- **สถานะ:** 🧪 ผ่าน tsc/lint/build — รอผู้ใช้ยืนยัน + runtime test (DB `novels=0` ยังไม่เห็นข้อมูลจริง)
- **สิ่งที่ทำ:** พอร์ต reference `Divaparadise Studio` (Google Flow) ลง monorepo Next.js 16 — แปลง raw Tailwind ของ Flow เป็น design tokens ของโปรเจกต์ (`gold`/`ink`/`surface`/`paper`/`muted`) และใช้ Server Component ก่อน ตาม canon
  - `src/components/novels/ReaderStage.tsx` (ใหม่): ชุดควบคุมการอ่าน — ขนาดฟอนต์ 14–22px · line-height 1.4–2.2 · ธีม Velvet/Parchment/Obsidian · TTS (Web Speech, `useSyncExternalStore` hydration-safe) · ห่อ children (`<RichText />` server)
  - `src/components/novels/NovelShelfBrowser.tsx` (ใหม่): HomePortal — ช่องค้นหา + กรองหมวดหมู่ + กริดนิยาย (client, filter local state) บน `/novels`
  - `src/lib/content/render/plain-text.ts` (ใหม่) + `src/lib/content/index.ts`: `docToPlainText()` แปลง doc jsonb → ข้อความ สำหรับ TTS/SEO
  - `src/app/novels/[slug]/[chapterSlug]/page.tsx`: ห่อ `<RichText>` ด้วย `<ReaderStage plainText={docToPlainText(...)}>`
  - `src/app/novels/page.tsx`: แทนกริด static ด้วย `<NovelShelfBrowser>`
- **ผลทดสอบ (รันจริง):** `npm run type-check` = 0 · `npx eslint` (2 ไฟล์) = 0 · `npm run build` = 0 (31 routes ครบ)
- **ค้าง:** ยังไม่ runtime-test (ตาราง `novels/chapters` = 0 แถว) · `ReaderStage` ยังใช้ raw hex บางจุด (#0d0d14) ควร map เป็น token ก่อน runtime · BookDetail (follow/rating/comment/ป้ายราคา) + WriterStudio (Supabase CRUD) + seed ยังไม่ทำ · schema pricing coins/฿ ยังไม่มี column (มีแค่ `is_free`) · ไม่ commit/push
### 2026-12-08 — Novel BookDetail (reader-facing): ป้ายราคา ฟรี/ล็อก บนสารบัญ

- **ประเภท:** code (frontend, reader) — ไม่มี DB/SQL/migration/commit/push
- **สถานะ:** 🧪 ผ่าน tsc/lint/build — รอ runtime (DB `novels=0` ยังไม่เห็นผลจริง)
- **สิ่งที่ทำ:** map `chapters.is_free` → ป้าย "ฟรี / ล็อก" บนสารบัญ `/novels/[slug]` (ตรง `renderPriceBadge` ของ Flow แต่ใช้ column ที่มีอยู่จริง; coins/฿ ยังไม่มี column → defer ไป Phase 2)
  - `src/lib/novels/queries.ts`: `ChapterSummary.is_free` + select เพิ่ม `is_free`
  - `src/app/novels/[slug]/page.tsx`: badge ข้าง "อ่าน"
- **ผลทดสอบ (รันจริง):** `npm run type-check` = 0 · `npx eslint` (2 ไฟล์) = 0 · `npm run build` = 0 (31 routes)
- **ค้าง:** bookmark (`bookshelf`) + อ่านต่อ (`reading_progress`) ต้อง auth/server-action → ขั้นถัดไป · rating/comment/follow ต้อง migration ใหม่ · WriterStudio CRUD + seed ยังไม่ทำ · ไม่ commit/push
### 2026-12-08 — Novel WriterStudio: Supabase CRUD จริง (แทน mock /dashboard/novels)

- **ประเภท:** code (feat) — server actions + query + UI · ไม่มี migration/seed/commit/push
- **สถานะ:** 🧪 ผ่าน tsc/lint/build — รอ runtime ทดสอบ (ต้องล็อกอิน staff + DB `novels=0`)
- **สิ่งที่ทำ:** แทน mock `OwnerNovelsPage` ด้วย `WriterStudioForm` ผูก Supabase จริง (ตาม reference Flow WriterStudio — ตัด AI + coins/฿ ตามข้อจำกัด)
  - `src/lib/novels/slug.ts` (ใหม่): `slugifyTitle()` (ชื่อไทย → fallback, กัน slug ซ้ำ)
  - `src/lib/content/render/plain-text.ts` + `index.ts`: + `plainTextToDoc()` (text → doc jsonb)
  - `src/app/dashboard/novels/actions.ts` (ใหม่, "use server"): `saveNovel` / `addChapter` / `deleteChapter` (เขียนผ่าน RLS staff `has_role_level(90)`)
  - `src/lib/novels/queries.ts`: + `WriterNovel`/`WriterChapter` + `getStudioNovels()` (staff อ่านทุกเรื่อง)
  - `src/components/dashboard/owner-novels/WriterStudioForm.tsx` (ใหม่): ข้อมูลนิยาย + เพิ่มตอน + รายการ/ลบตอน
  - `src/app/dashboard/novels/page.tsx`: `<OwnerNovelsPage />` → `<WriterStudioForm novels={...} />`
- **แมป:** `author_id` = ผู้ใช้ปัจจุบัน · pricing → `is_free` (coins/฿ ยังไม่มี column) · เนื้อหาข้อความ → `plainTextToDoc` · AI = stub "เร็ว ๆ นี้"
- **ผลทดสอบ (รันจริง):** `npm run type-check` = 0 · `npx eslint` (3 ไฟล์) = 0 · `npm run build` = 0 (31 routes)
- **ค้าง:** ยังไม่ runtime-test (staff login + DB ว่าง) · ปกนิยาย (cover upload) ยังไม่ทำ · coins/฿ + `author_name`(นามปากกา) + rating/comment/follow ต้อง migration (รอ decision A/B) · seed ยังไม่ทำ (รออนุมัติ) · ไม่ commit/push
### 2026-12-08 — Novel HomePortal: เพิ่ม Featured Showcase (ครบ Flow)

- **ประเภท:** code (frontend, reader) — ไม่มี DB/migration/commit
- **สถานะ:** 🧪 ผ่าน tsc/lint/build — รอ runtime (DB ว่าง)
- **สิ่งที่ทำ:** เติม Featured Showcase ("นิยายแนะนำประจำสัปดาห์" + ปก + ปุ่ม อ่าน/เขียน) บน `/novels` ตาม Flow HomePortal ฉบับเต็ม
  - `src/lib/novels/queries.ts`: `NovelCard.chapter_count?` + `getPublishedNovels()` fetch จำนวนตอน published
  - `src/app/novels/page.tsx`: + Featured section (`next/image` + `<Link>`)
- **ผลทดสอบ (รันจริง):** `npm run type-check` = 0 · `npx eslint` = 0 · `npm run build` = 0
- **ค้าง:** author/rating/views/"กำลังอ่าน" บนการ์ดยังต้องรอ column/tables + auth · ไม่ commit/push
### 2026-12-08 — Novel BookDetail: Bookmark + "อ่านต่อ" (bookshelf + reading_progress)

- **ประเภท:** code (feat) — server actions + auth read/write · ไม่มี migration/seed/commit/push
- **สถานะ:** 🧪 ผ่าน tsc/lint/build — รอ runtime (ต้องล็อกอิน + DB มีข้อมูล)
- **สิ่งที่ทำ:** ผูก `bookshelf` + `reading_progress` (ตารางที่มีอยู่จริงจาก N1.9G) เข้ากับ reader ตาม Flow `App.tsx` handlers
  - `src/lib/novels/library.ts` (ใหม่): `getLibrarySnapshot(userId, novelId)` → `{ bookmarked, lastReadSlug }`
  - `src/app/novels/[slug]/actions.ts` (ใหม่): `toggleBookmark` / `markReading`
  - `src/components/novels/BookmarkButton.tsx` (ใหม่): ปุ่มบุ๊กมาร์ก (optimistic + redirect login)
  - `src/components/novels/ReadingTracker.tsx` (ใหม่): บันทึกตอนที่อ่านตอนเปิด reader (fire-and-forget)
  - `src/lib/novels/queries.ts`: `NovelDetail.id` + return id
  - `src/app/novels/[slug]/page.tsx`: ปุ่ม "อ่านต่อจากตอนล่าสุด" + BookmarkButton
  - `src/app/novels/[slug]/[chapterSlug]/page.tsx`: mount `ReadingTracker`
- **ผลทดสอบ (รันจริง):** `npm run type-check` = 0 · `npx eslint` (6 ไฟล์) = 0 · `npm run build` = 0 (31 routes)
- **ค้าง:** follow/comment/rating/unlock ยังต้องรอ migration (②) · coins/฿ + author_name ยังไม่มี column · seed (③) ยังรออนุมัติ · ไม่ commit/push
### 2026-12-08 — ✅ อนุมัติ: ระบบ Novel สู่ 100% (Roadmap + migration + seed)

- **ประเภท:** อนุมัติ (ผู้ใช้) + planning/เอกสาร/SQL draft — ยังไม่ apply/ไม่ commit
- **สถานะ:** ✅ อนุมัติแล้ว — ผู้ใช้สั่ง "อนุญาต อัปเดต README + สร้าง Roadmap + แก้ไข/ออกแบบ ให้สำเร็จ 100%"
- **สิ่งที่ทำรอบนี้:**
  - สร้าง `docs/NOVELS_ROADMAP_V1.md` — แผน 5 phase (A draft → B apply → C code → D seed → E README+validate) + mapping + decisions locked
  - สร้าง `docs/sql/20261209-novels-fidelity-up.sql` + `-down.sql` (draft — ยังไม่ apply):
    - `novels`: +`author_name` · `views` · `rating_sum` · `rating_count`
    - `chapters`: +`pricing_type` (free/coins/thb) · `price_amount`
    - ตารางใหม่: `follows` · `novel_comments` · `illustrations` · `unlocked_chapters` + RLS + grants (ตาม pattern N1.9G)
- **ถัดไป:** phase B verify production schema → apply · phase C code (author_name/pricing/follow/comment/rating/unlock) · phase D seed · phase E README + validate
- **หมายเหตุ:** ไม่ commit/push (รอคำสั่ง "อนุมัติ commit" แยก)
### 2026-12-08 — Novels Fidelity migration APPLIED + queries updated

- **ประเภท:** DB apply (อนุมัติแล้ว) + code (query)
- **สถานะ:** ✅ applied + verified
- **Apply:** dry-run (BEGIN+ROLLBACK) exit 0 → apply single-transaction exit 0
- **Verify:** ตารางใหม่ `follows`/`illustrations`/`novel_comments`/`unlocked_chapters` · `novels` +`author_name`/`views`/`rating_sum`/`rating_count` · `chapters` +`pricing_type`/`price_amount` — ครบ · tables เดิมไม่กระทบ
- **Code:** `src/lib/novels/queries.ts` — `NovelCard`/`WriterNovel`/`WriterChapter` + fields ใหม่ + `NOVEL_FIELDS` + `getStudioNovels`
- **ค้าง:** code UI (WriterStudioForm author_name+pricing · BookDetail follow/comment/rating/unlock) · seed · README · ไม่ commit/push
### 2026-12-08 — ระบบ Novel 100% เสร็จ (code + migration + seed + README)

- **ประเภท:** code + DB apply + seed + เอกสาร (อนุมัติแล้วทั้งหมด)
- **สถานะ:** 🧪 ผ่าน tsc/lint/build + migration/seed verified — รอผู้ใช้ runtime ยืนยัน (จึงยังไม่ติด ✅)
- **ทำครบตาม `docs/NOVELS_ROADMAP_V1.md`:**
  - **Phase B:** migration fidelity APPLIED (`novels` +`author_name`/`views`/`rating_sum`/`rating_count` · `chapters` +`pricing_type`/`price_amount` · ตารางใหม่ `follows`/`novel_comments`/`illustrations`/`unlocked_chapters`) + rating trigger APPLIED
  - **Phase C:** code — `WriterStudioForm` (นามปากกา + ราคา 3 แบบ free/coins/thb) · `BookDetail` (namaปากกา + FollowButton + star rating + CommentSection) · `social.ts` + `FollowButton`/`CommentSection`
  - **Phase D:** seed 3 เรื่อง / 6 ตอน (`scripts/seed-novels.ts`, service role + `plainTextToDoc`)
  - **Phase E:** README (changelog + §6.0 + §6.3) + `docs/NOVELS_ROADMAP_V1.md`
- **ผลทดสอบ (รันจริง):** `type-check`=0 · `lint`=0 · `build`=0 · migration dry-run/apply=0 · trigger apply=0 · seed=3 novels/6 chapters
- **ค้าง:** runtime smoke test (รอเปิดเบราว์เซอร์) · ปก upload/AI ยัง stub · ยังไม่ commit/push (รอคำสั่ง "อนุมัติ commit")
### 2026-12-08 — Runtime verification + cover upload (bucket) + ศรีด

- **ประเภท:** verify (runtime/schema) + code (cover upload) + bucket
- **สถานะ:** 🧪 ผ่านทั้งหมด — รอผู้ใช้ยืนยันบนเบราว์เซอร์ (login staff)
- **Runtime smoke (production server จริง):** `/novels`=200 · `/novels/obsidian-crown`=200 · `/novels/obsidian-crown/chapter-1`=200 · `/novels/jade-blade`=200 · `/dashboard/novels`=307 (guard anon) · `/`=200
- **CRUD (schema จริง, psql):** INSERT novel ✅ · UPDATE ✅ · SELECT verify ✅ · DELETE cleanup ✅ (เหลือ 0)
- **Seed:** 3 novels / 6 chapters (ยืนยัน count)
- **Cover upload:** สร้าง bucket `novel-covers` (public) + storage policy (staff insert) ✅ · `uploadNovelCover` action + cover preview/อัปโหลด form ใน `WriterStudioForm`
- **Build:** `type-check`=0 · `lint`=0 · `build`=0 (Compiled successfully)
- **ค้าง / ข้อจำกัด:** AI ปก/Writer/ภาพประกอบ = stub (ไม่มี AI service/`flow-sdk`) · ยังไม่ commit/push (รอ "อนุมัติ commit")
### 2026-12-08 — Reader: gate ตอนล็อก (เหรียญ/฿) ตาม unlocked_chapters

- **ประเภท:** code (reader gating) — ไม่มี migration/seed/commit
- **สถานะ:** 🧪 ผ่าน tsc/lint/build
- **สิ่งที่ทำ:** ปิด gap — ตอนที่ไม่ฟรี (coins/thb) + ยังไม่ได้ unlock → โชว์หน้าจอล็อก (ไม่โชว์เนื้อหา) แทนที่จะอ่านได้ตรง
  - `src/lib/novels/library.ts`: + `isChapterUnlocked(userId, chapterId)` (เช็ค `unlocked_chapters`)
  - `src/lib/novels/queries.ts`: `ChapterDetail` + id/is_free/pricing_type/price_amount
  - `/novels/[slug]/[chapterSlug]/page.tsx`: เช็ค gating → lock screen (`Lock` icon + ราคา) เมื่อล็อก, `ReadingTracker` ทำงานเฉพาะตอนที่ไม่ล็อก
- **ผลทดสอบ (รันจริง):** `type-check`=0 · `lint`=0 · `build`=0 (Compiled successfully)
- **หมายเหตุ:** ปลดล็อกจริง (จ่าย coins/฿) = Phase 2 (ต้องรอ Wallet) — ตอนนี้ lock screen บอก "เร็ว ๆ นี้"
- **ค้าง:** ยังไม่ commit/push (รอ "อนุมัติ commit")
### 2026-12-09 — Navbar dropdown Reader/Writer + Home เชื่อม DB จริง + Writer Studio prerender fix (ไม่ลบโครงเดิม)

- **ประเภท:** code (navigation + reader/writer wiring + prerender) — ไม่มี migration/seed/commit
- **สถานะ:** 🧪 ผ่าน tsc/lint/build + runtime smoke
- **สิ่งที่ทำ:** ตามคำสั่ง "ไม่ลบโครงสร้างเก่า แต่เพิ่มลิงค์ให้เชื่อมต่อตามระบบ":
  - Navbar: เพิ่ม `ChevronDownIcon` · dropdown **Reader** (คลังนิยาย `/novels` · กำลังอัปเดต `/novels?status=ongoing` · อ่านล่าสุด · เขียนนิยาย) · dropdown **Writer** (Writer Studio `/dashboard/novels` · Dashboard `/dashboard` · Profile `/profile`)
  - Desktop: hover + click + `aria-expanded` + ปิดเมื่อคลิกข้างนอก/`Esc` · Writer disabled ถ้าไม่มี session; Mobile: accordion แยก Reader/Writer + hint "ต้องล็อกอินก่อน"
  - Home ไม่ลบ: `NovelShelf` mock เดิมยังอยู่เป็น fallback · เพิ่ม `HomeNovelShelf`/`HomeFeatured` ดึง `getPublishedNovels()` จริง (DB) ผ่าน `Suspense` + `connection()` — ถ้ามีข้อมูลจริงใช้จริงก่อน (สูงสุด 8 เรื่อง) · `FeaturedNovel` รับ novel จริง (ปก/ชื่อ/เรื่องย่อ/rating/ตอน/ลิงก์อ่านจริง)
  - Anchors ทุกจุดแก้เป็น `/#...` (ข้ามหน้าได้) · `navLinks.novels → /novels` · `quickAccess.novels → /novels`, `wallet → /dashboard/novels` · `footerLinks` + คลังนิยาย/Writer Studio · `DashboardLayout` sidebar เพิ่ม "คลังนิยาย (Reader)" `/novels` + "Writer Studio"
  - Reader filter: `?status=` query จริง (`getPublishedNovels(status)`) + แถวกรองสถานะใน `NovelShelfBrowser` (ทั้งหมด/กำลังเขียน/จบแล้ว/ฉบับร่าง/เก็บถาวร)
  - Writer Studio prerender: `/dashboard/novels` เพิ่ม `await connection()` (แบบเดียวกับ `/dashboard`+`/profile`) → ไม่ติด `Date.now()` prerender แล้ว
  - WriterStudioForm: เปิดฟอร์มด้วยนิยายแรก (ไม่เปิดหน้าว่าง) + validate `title/chapterTitle/contentText` + `coverMsg` แสดงสถานะอัปโหลด/ข้อความ error ชัด
  - `uploadNovelCover`: คืน `{ok, error}` (ไม่กลืน error) · path `${user.id}/...` ตรง storage policy เดิม · revalidate `/dashboard/novels` + `/novels`
  - Support: แก้ลิงก์ตาย `/verify-email` → ข้อความในหน้าจริง
  - `getPublishedNovels(status?)`: รับพารามิเตอร์สถานะ (server filter)
- **ผลทดสอบ (รันจริง):**
  - `npm run type-check` = 0 · `npx eslint` (ไฟล์ที่แตะ) = 0 · `npm run build` = 0 (Compiled successfully, 31 routes)
  - Runtime (dev :3000): `/` 200 (มี Reader + obsidian-crown + jade-blade + cyb) · `/novels` 200 · `/novels?status=ongoing` 200 (เฉพาะ ongoing/cyber/obsidian) · `/novels/obsidian-crown` 200 · `/novels/obsidian-crown/chapter-1` 200 · `/support`·`/terms`·`/auth/login` 200 · `/dashboard/novels` 307 (guard anon)
- **ค้าง:** การกด บันทึก/เพิ่มตอน/อัปโหลดปก ต้อง login staff บนเบราว์เซอร์จริง (error จะแสดงในฟอร์ม) · ยังไม่ commit/push (รอบันทึก "อนุมัติ commit")
