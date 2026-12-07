# NOVELS READER V1 — N1.6 IMPLEMENTATION READINESS REVIEW

> **สถานะ:** 📘 Review (Documentation Only) — ไม่เขียนโค้ด/ไม่สร้าง migration/ไม่ apply SQL/ไม่ commit/push/deploy
> **Phase:** N1.6 (ก่อนเริ่ม implement)
> **อ้างอิง:** N1.1–N1.5 (committed `68fb1e0`)

---

## 1) สรุป Readiness ตามด้าน

| ด้าน | Readiness | หมายเหตุ |
|---|---|---|
| Database | 🟡 PARTIAL | design final (N1.4) แต่ยังไม่มีตาราง/migration file |
| RLS | 🟡 PARTIAL | policy design พร้อม แต่ยังไม่ apply + ยังไม่ทดสอบ negative |
| Storage | 🔴 NOT READY | ยังไม่มี bucket `novel-covers` + policy |
| SEO | 🟡 PARTIAL | spec พร้อม (renderer/JSON-LD/sitemap) แต่ยังไม่ implement |
| Reader Experience | 🔴 NOT READY | ยังไม่มี route/UI (`/novels` ไม่มี) |
| Future Compatibility | ✅ READY | Rich Text JSON + versioning + whitelist รองรับ Studio |

**Overall: 🟡 PARTIALLY READY** — สถาปัตยกรรม/ดีไซน์ครบ แต่ implementation prerequisites ยังไม่ถูกสร้าง

---

## 2) Database Readiness

| ตรวจ | ผล |
|---|---|
| Schema design (novels/chapters/bookshelf/reading_progress) | ✅ final (N1.4) |
| `chapters.content jsonb` + `content_version` + checks | ✅ design |
| Migration up/down file | ❌ ยังไม่สร้าง (ห้ามในรอบก่อน) |
| Tables applied | ❌ ไม่มี |
| Dry run | ❌ ยังไม่ทำ |

**สรุป:** ออกแบบพร้อม; ต้องมี migration draft + dry run + apply (แยกอนุมัติ)

## 3) RLS Readiness

| ตรวจ | ผล |
|---|---|
| public read เฉพาะ published (novels/chapters) | ✅ design |
| draft เฉพาะ author/staff | ✅ design |
| bookshelf/progress read-own/write-own | ✅ design |
| grants ให้ `anon` (public read) | ⚠️ ต้องกำหนด/ทดสอบ (เดิม profiles ปิด anon) |
| negative test (draft ไม่รั่ว) | ❌ ยังไม่ทำ |

**สรุป:** policy พร้อม; ต้องทดสอบ negative + ตรวจ grant จริงก่อนเปิด public

## 4) Storage Readiness

| ตรวจ | ผล |
|---|---|
| Bucket `novel-covers` | ❌ ยังไม่สร้าง |
| Policy public read / owner write | ❌ ยังไม่สร้าง |
| ชนิด/ขนาดไฟล์ + path convention | ✅ design |
| `next.config` image qualities | ✅ มีอยู่ |

**สรุป:** NOT READY — ต้องสร้าง bucket + policy + จำกัดชนิด/ขนาด

## 5) SEO Readiness

| ตรวจ | ผล |
|---|---|
| SSR/RSC render plan | ✅ spec |
| metadata + JSON-LD | ⚠️ ยังไม่ implement |
| sitemap/noindex draft | ⚠️ ยังไม่ implement |
| `content_html` cache | ⏳ optional (ไม่ใช้ MVP) |

**สรุป:** design พร้อม; implement ตอนทำหน้า UI

## 6) Reader Experience Readiness

| ตรวจ | ผล |
|---|---|
| Route `/novels`, `/novels/[slug]`, reader | ❌ ไม่มี |
| Catalog/Detail/TOC/Reader components | ❌ ไม่มี |
| Bookshelf/Progress UI | ❌ ไม่มี |
| Sanitizer + Renderer | ❌ ยังไม่มี |

**สรุป:** NOT READY — ต้อง implement UI + validator + renderer

## 7) Future Compatibility

| ตรวจ | ผล |
|---|---|
| Rich Text JSON ↔ Tiptap/Studio | ✅ |
| Versioning (content_version + upgrade chain) | ✅ design |
| Whitelist → multi-creator ปลอดภัย | ✅ design |
| Premium (`is_free`) + Wallet อนาคต | ✅ เตรียมไว้ |
| Collaboration (Yjs) อนาคต | ✅ ไม่ปิดกั้น |

**สรุป:** READY — สถาปัตยกรรมไม่ปิดกั้นอนาคต

---

## 8) PASS

- สถาปัตยกรรมครบ (N1.1–N1.5) และ committed
- data model + security model ชัดเจน (whitelist/no raw HTML)
- future (Creator Studio) รองรับโดยไม่ต้อง migrate ซ้ำ

## 9) WARNING

- ต้องอนุมัติ dependency **Tiptap** ก่อน implement validator/renderer
- anon read grant เป็นจุดใหม่ ต้องทดสอบให้แน่ใจว่าไม่เปิดเกิน
- ยังไม่มี negative RLS test (draft/premium leak)
- performance/large doc + `content_html` staleness
- SEO ยังไม่ implement

## 10) BLOCKER (ก่อน implement)

- 🔴 ยังไม่มี **tables** (ต้อง migration draft → dry run → apply ตามขั้นอนุมัติ)
- 🔴 ยังไม่มี **bucket** `novel-covers`
- 🔴 ยังไม่มี **validator (zod) + renderer (RSC)**
- 🔴 ยังไม่มี **routes/UI** `/novels`

---

## 11) Readiness Verdict

```text
OVERALL: 🟡 PARTIALLY READY
  - Design/Architecture : READY
  - DB/RLS applied      : NOT READY (draft only)
  - Storage             : NOT READY (no bucket)
  - Validator/Renderer  : NOT READY (no code)
  - UI/Routes           : NOT READY
  - Future compatibility: READY
```

## 12) Recommended Implementation Order (ถัดไป)

1. **อนุมัติ Tiptap** + implement validator (zod) + renderer (RSC) — ทดสอบด้วย fixture JSON (ไม่ต้องมี DB)
2. **ร่าง migration up/down (draft)** → DB-level dry run (transaction+rollback)
3. **Apply migration** (แยกอนุมัติ) + สร้าง **bucket** `novel-covers` + policy
4. Implement routes/UI: `/novels` → `[slug]` (detail/TOC) → reader → bookshelf/progress
5. SEO (metadata/JSON-LD/sitemap) + a11y pass + performance

---

*เอกสารนี้เป็น Review (Documentation Only) — ไม่มีการเขียนโค้ด/สร้าง migration/apply SQL/commit/push/deploy*
