# DIVAPARADISES.COM — CREATOR PLATFORM MASTER PLAN

> **สถานะ:** 📘 Master Blueprint (Documentation Only)
> **เวอร์ชัน:** 1.0 · **วันที่:** 2026-12-07
> **ขอบเขต:** แผนระดับสถาปัตยกรรมสำหรับ Creator Platform ทั้งระบบ
> **กฎ:** เอกสารนี้ **ไม่แทนที่** Canon เดิม — เมื่อขัดกันให้ Canon ที่ประกาศ (และบันทึกใน Conflict Register §2) เป็นตัวตัดสินจนกว่าจะมีคำสั่งแก้ Canon

---

## 1) Executive Summary

DIVAPARADISES เป็น **Creator Platform** ที่รวม นิยาย · เพลง · Divine Tarot · เกม · DEV · Community · Profile · Inventory และในอนาคต World · Wallet · Marketplace ไว้ใน **บัญชีเดียว ชุมชนเดียว**

แผนนี้กำหนดภาพรวมสถาปัตยกรรม เป้าหมายคือให้ทุกโมดูล **ต่อยอดจาก Foundation ที่มีอยู่จริง** (Supabase auth · profiles · roles/user_roles · inventory 3A/3B) โดย **ไม่สร้างระบบซ้ำ** และ **ไม่รื้อ Foundation**

**หลักการใหญ่ 6 ข้อ**
1. **Supabase เป็น Source of Truth** ของ auth/profile/roles/inventory (Prisma เป็นเครื่องมือ dev เท่านั้น)
2. **บังคับสิทธิ์ที่ฐานข้อมูล** (RLS + RPC) — UI เป็นเพียงการแสดงผล
3. **ทุก mutation สำคัญต้องมี ledger** (inventory_events / exp_events / wallet_events ในอนาคต)
4. **แยก Domain ให้ชัด**: Identity · Content · Community · Economy · World
5. **ทีละ Phase ตาม `MASTER RULE.md`** — Analysis → Approval → Implementation → Verification → Report
6. **Owner/Super Admin ก่อน** แล้วจึง Reader แล้วจึง Creator (สอดคล้องสถานะปัจจุบันที่มีแค่ Owner/Super Admin)

**สถานะปัจจุบัน (สรุป):** Auth + Profile + Roles(DB) + Inventory พร้อมใช้งาน; Admin Console/Audit/Rules/Community/Feed/Novels/Music ยังไม่เริ่ม

---

## 2) Canon Conflicts Register (STEP 2)

> ห้ามแก้ Canon ในรอบนี้ — บันทึกไว้เพื่อให้เจ้าของตัดสิน (ดู Recommendation §25)

| # | หัวข้อ | เอกสาร A ระบุ | เอกสาร B ระบุ | ผลกระทบ | ระดับ | คำแนะนำ |
|---|---|---|---|---|---|---|
| C1 | **Phase 3C/3D** | `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` §24: 3C = World Foundation, 3D = Housing & Decoration | `PHASE_3C_ACTIONS_PLAN.md` + `PHASE_3C_1_ARCHITECTURE_REVIEW.md`: 3C = Inventory Actions, 3D = World Foundation | สื่อสารผิดเฟส วางแผนทับซ้อน | ✅ RESOLVED | **D-C1** → 3C = Inventory Actions, 3D = World Foundation (`CANON_DECISIONS.md`) |
| C2 | **World Save Model** | Canon V1.1 §18–20: world = `localStorage` (+backup/export/import JSON) | `WORLD_STORAGE_STRATEGY.md`: Server Authoritative (localStorage เป็น cache เท่านั้น) | โกง state, ข้ามอุปกรณ์หาย, ขัด ledger | ✅ RESOLVED | **D-C2** → Server-Authoritative; localStorage = cache (`CANON_DECISIONS.md`) |
| C3 | **Role Hierarchy** | Community Canon V1 / Bible v1: `User→Creator→Creator Pro→Verified Creator Pro→Partner Creator` + Tracks (Writer/Musician/Artist/Tarot Reader/Creator/Developer) | DB (`roles`): มีแค่ `owner(100)/super_admin(90)/user(10)` | ออกแบบ role ไม่ตรงกับ DB จริง | 🟡 WARNING | แยก **Tier** (roles) กับ **Track** (creator_tracks) ตาม §4 |
| C4 | **Creator Criteria** | Community Canon: Creator = email verified; Creator Pro = 30+ วัน + portfolio | ไม่มีใน DB; ยังไม่มี creator จริง | เกณฑ์กำกวม | 🟡 WARNING | กำหนดเกณฑ์เป็น `site_rules`/`creator_tracks` เมื่อเปิด Creator Program |
| C5 | **Role count** | README อ้าง "11 ระดับ" (local `role_definitions`) | Supabase `roles` = 3 ระดับ | สองระบบ role ขัดกัน | 🟡 WARNING | ประกาศ Supabase เป็น SoT; local เป็นของ dev |
| C6 | **Naming: Creator Studio** | Canon: `studio.divaparadises.com` (subdomain) | ไม่มีการตัดสิน cookie/session ข้าม subdomain | auth ข้าม host ใช้งานไม่ได้ | 🟡 WARNING | ตัดสินก่อน Phase Studio (route ภายใน vs subdomain + cookie domain) |

**ไม่มี Conflict:** 9 Inventory Categories · 7 Rarity (`common…divine`) · currency อยู่นอก inventory (Wallet) · furniture ใช้ `metadata.domain` — สอดคล้องทุกเอกสาร

---

## 3) Architecture Overview

```text
                     DIVAPARADISES PLATFORM
 ┌───────────────────────────────────────────────────────────────┐
 │ IDENTITY      auth.users · profiles · roles/user_roles         │
 │               creator_tracks (ใหม่) · achievements (ใหม่)      │
 ├───────────────────────────────────────────────────────────────┤
 │ CONTENT       novels · chapters · albums · tracks · tarot ·    │
 │               games · dev_articles · releases                  │
 ├───────────────────────────────────────────────────────────────┤
 │ COMMUNITY     posts · comments · reactions · bookmarks ·       │
 │               follows · feed_posts · groups                    │
 ├───────────────────────────────────────────────────────────────┤
 │ INVENTORY     item_definitions · inventory_items ·             │
 │               inventory_events (มีแล้ว)                        │
 ├───────────────────────────────────────────────────────────────┤
 │ ECONOMY       wallet_accounts · wallet_transactions ·          │
 │ (อนาคต)       marketplace_orders · marketplace_trades          │
 ├───────────────────────────────────────────────────────────────┤
 │ WORLD         world_zones · world_plots · player_properties ·  │
 │ (อนาคต)       player_buildings · world_objects                 │
 └───────────────────────────────────────────────────────────────┘
        ▲ ทุกโดเมนอ้าง Identity (user_id) และบังคับสิทธิ์ด้วย RLS
```

**ลำดับพึ่งพา:** Identity → Content → Community → Economy → World (ห้ามเริ่ม Economy/World ก่อน Content/Community พร้อม)

---

## 4) Role Architecture & Creator Tracks

### 4.1 สองมิติ (แก้ Conflict C3)

- **Tier (ลำดับชั้นความไว้วางใจ)** → ตาราง `roles` เดิม (เพิ่มได้ภายหลัง)
- **Track (สายงานสร้างสรรค์)** → ตารางใหม่ `creator_tracks` (1 ผู้ใช้มีหลาย track ได้)

> เหตุผล: `roles.level` เป็น UNIQUE → ถ้าเอา Writer/Artist/Musician ไปยัดเป็น role จะรองรับได้เพียง track เดียวต่อผู้ใช้

### 4.2 Tier Ladder

| Role | Level | หมายเหตุ |
|---|---|---|
| Guest | 0 | ไม่มีแถว user_roles |
| User | 10 | default (trigger อัตโนมัติ) |
| Verified Creator | 40 | ผ่านเกณฑ์ creator (track approved + อีเมลยืนยัน) |
| Moderator | 80 | จัดการรายงาน/เนื้อหา |
| Super Admin | 90 | มีแล้ว |
| Owner | 100 | มีแล้ว |

> Reader **ไม่ใช่ role** — เป็นความสามารถพื้นฐานของ User

### 4.3 Creator Tracks

`creator_tracks(user_id, track, status, approved_by, approved_at, note)`
- `track`: `writer | musician | artist | tarot_reader | developer`
- `status`: `none | pending | approved | rejected | revoked`

### 4.4 Permission Matrix

| ความสามารถ | Guest | User | Writer/Creator(track) | Verified Creator | Moderator | Super Admin | Owner |
|---|---|---|---|---|---|---|---|
| อ่านเนื้อหาสาธารณะ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Like/Comment/Bookmark | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Post/Feed | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| เผยแพร่เนื้อหา (ตาม track) | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| ยื่นสมัคร Creator | ❌ | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Creator Studio | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| รายงานเนื้อหา | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Moderation queue | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| อนุมัติ Creator | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| มอบ/ถอด role | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ (ต่ำกว่าตน) | ✅ |

---

## 5) Profile V2 (สรุป — รายละเอียดที่ `PROFILE_V2_PLAN.md`)

โปรไฟล์แบบ **Facebook + Game Character + Creator Portfolio** ใช้ข้อมูลที่มีแล้ว (`profiles`) + ต่อยอดจาก achievement/badge/track

ฟิลด์หลัก: Avatar · Cover · Bio · Level · EXP · Creator Rank(track) · Achievements · Badges/Titles (จาก inventory) · Inventory Showcase · Recent Activity · Creator Statistics · Followers/Following (อนาคต)

---

## 6) Achievements & EXP

- **ปัญหา:** `profiles.exp/level` เป็นคอลัมน์ที่ผู้ใช้เขียนไม่ได้ แต่ **ยังไม่มีกลไกเพิ่ม EXP** และไม่มี ledger
- **แผน:** ตาราง `exp_events(user_id, delta, reason, ref_type, ref_id, created_at)` + RPC `award_exp()` + trigger อัปเดต `profiles.exp/level` (สูตรกำหนดโดยเจ้าของ)
- **Achievements:** `achievements` (catalog) + `user_achievements` (ปลดล็อกแล้ว) — ปลดล็อกได้จาก event (สมัคร, ยืนยันอีเมล, อ่านครบ N, ได้รับ follower)
- **Creator Reputation:** แยกจาก EXP (มาจากคุณภาพ/รายงาน) ไม่รวมเป็นตัวเลขเดียว

---

## 7) Inventory Integration

ใช้ inventory 3 ชั้นเดิม **ไม่ต้องออกแบบใหม่**:

| ของ | Category | ใช้กับ Profile |
|---|---|---|
| Badge | `badge` | แสดงเมื่อ `is_equipped` |
| Title | `title` | ใต้ชื่อ (1 ชิ้น) |
| Avatar frame | `avatar` | กรอบรูป (ห้ามทับ `avatar_url`) |
| Collectible/Gift | `collectible`/`gift` | Showcase (ผู้ใช้เลือก) |
| Consumable | `consumable` | ไม่แสดง |

**ข้อจำกัดสำคัญ:** RLS ฝั่ง inventory เป็น read-own → การแสดงของคนอื่นบนโปรไฟล์สาธารณะต้องทำผ่าน **view/RPC public projection** (ไม่เปิด RLS กว้าง)
**ต้องรอ:** A8 (ledger ของ equip) ก่อนฟีเจอร์ equip ถือว่าตรง canon

---

## 8) Community

- **หมวด:** Novels · Music · Tarot · AI · Games · Art · Dev (ตาม canon)
- **ประเภทเนื้อหา:** Text · Article · Image · Video · Audio · Poll · Live (เริ่ม Text + Image ก่อน)
- **ตารางเสนอ:** `communities` · `posts(category, content_type, status)` · `post_media`
- **โครงหน้า:** `/community` (Feed) · `/community/c/[category]` · `/community/p/[id]`
- **RLS:** อ่าน public ได้ (โพสต์ published) · เขียนเฉพาะเจ้าของ · ลบโดยเจ้าของ/Moderator

## 9) Feed

- **แท็บ:** For You · Following · Latest · Trending (canon)
- **ระยะแรก:** Latest + Following (query ตรง) — For You/Trending ต้องมี interaction data ก่อน
- **ตาราง:** `follows` · `posts` · `reactions` · `comments` · `bookmarks`
- **Implementation:** Server Component + pagination (`range()`), หลีกเลี่ยง infinite scroll ที่โหลดหนัก

## 10) Followers / Following

- `follows(follower_id, following_id, created_at)` PK `(follower_id, following_id)`
- ต้องมีกัน self-follow, นับ followers/following (view หรือ counter)
- ใช้กับ Profile V2 ("Future Followers/Following")

## 11) Creator Program

```text
User → ยื่นใบสมัคร (creator_applications: track, portfolio, status=pending)
     → ตรวจอัตโนมัติ (email, อายุบัญชี, ไม่มี sanction)
     → Super Admin/Owner อนุมัติ (RPC) → creator_tracks approved
     → ปลดล็อก Creator Studio → ปรับ tier Verified Creator เมื่อครบเกณฑ์
```

- **ข้อห้าม:** ห้ามเปิดรับ creator สาธารณะก่อนมี Moderation + Rate limit
- **Monetization:** ห้ามก่อน Wallet (Phase 4)

## 12) Novels

| ระยะ | ฟีเจอร์ | ตาราง |
|---|---|---|
| N1 Reader | Catalog, Detail, Chapter Reader, Bookmark, Progress | `novels` · `chapters` · `bookshelf` · `reading_progress` |
| N2 Studio | Draft/Publish editor, Cover | `chapters.status` · Storage `novel-covers` |
| N3 Author Page | Author profile, ผลงาน | `author_profiles` |
| N4 Premium | ตอนเสียเงิน | รอ Wallet |

รายละเอียดที่ `NOVELS_READER_V1_PLAN.md`

## 13) Music

| ระยะ | ฟีเจอร์ | หมายเหตุ |
|---|---|---|
| M1 Library | Album, Track, Lyrics, เล่นในหน้า | ต้องตัดสินลิขสิทธิ์ + hosting |
| M2 Artist Page | หน้าศิลปิน | `artists` · `albums` · `tracks` |
| M3 Studio | อัปโหลดเสียง, MV, Karaoke | Storage ไฟล์ใหญ่/ค่าใช้จ่าย |
| M4 Monetization | ขาย/สตรีม | รอ Wallet + ลิขสิทธิ์ |

## 14) Tarot

| ระยะ | ฟีเจอร์ | หมายเหตุ |
|---|---|---|
| T1 | ไพ่ 78 ใบ (static), Daily Card (deterministic ตามวันที่+user) | ไม่ต้อง DB |
| T2 | Three Card, Celtic Cross | seed ฝั่ง client |
| T3 | Journal, Learning articles | `tarot_journal` (read-own) |
| T4 | Community readings | รอ Community |

## 15) Games

- **G1:** หน้าเกม (catalog static) `games`
- **G2:** Dev Logs `game_updates`
- **G3:** Play System — แผนแยก ไม่อยู่ในขอบเขตนี้

## 16) Dev

- **D1:** เอกสาร (MDX/static ที่ public-safe เท่านั้น — ห้ามเปิด canon ภายใน/credential)
- **D2:** Release notes (จาก `docs/work-log.md` / git tags)
- **D3:** Dev articles (Owner ก่อน → Creator Dev track หลังมี Moderation)

---

## 17) Chat (Design Only)

| ประเภท | ตาราง | ความเสี่ยง |
|---|---|---|
| Private | `conversations` · `conversation_members` · `messages` | อ่านข้ามผู้ใช้, spam |
| Group | เหมือน Private + `role` | mute/kick |
| Community | ผูก community | moderation real-time |
| Creator | ผูก creator | harassment, ลิงก์ภายนอก |

**ข้อเสนอ:** เริ่ม Private แบบไม่ realtime → เพิ่ม realtime หลัง rate limit + moderation พร้อม · Chat = ลำดับสุดท้าย

## 18) Moderation

- `reports(target_type, target_id, reason, status)` · `moderation_actions(actor, action, target, note)` · `sanctions(user_id, type, reason, until)`
- **บังคับก่อน:** เปิด Community/Chat/Creator สาธารณะ
- การระงับบัญชี = ต้องมี `account_status` (migration — ยังไม่มี)

## 19) Wallet (Phase 4)

- `wallet_accounts(user_id, balance Decimal, currency)` · `wallet_transactions(delta, reason, ref)` — **ledger ทุกครั้ง**
- Prisma มี model Wallet/Transaction อยู่แล้ว (dev) — Supabase ยังไม่มี
- **ห้าม** เก็บเงินเป็น inventory item (canon §15)

## 20) Marketplace (Phase 5)

- `marketplace_orders` · `marketplace_trades`
- ต้องมี ownership check จาก inventory + wallet ledger
- รอ Wallet + Moderation + Audit

## 21) World Integration (Phase 3D ตามคำแนะนำ §2 C1)

- ตาราง: `world_zones` · `world_plots` · `player_properties` · `player_buildings` · (อนาคต farming/pets)
- **Server Authoritative** ตาม `WORLD_STORAGE_STRATEGY.md` (แก้ Conflict C2)
- Inventory → placement ต้องตรวจ ownership + คืนของเมื่อ remove (no duplication)

---

## 22) Database Considerations

| เรื่อง | ข้อกำหนด |
|---|---|
| SoT | Supabase (auth/profiles/roles/inventory/content) · Prisma = dev CLI |
| RLS | เปิดทุกตาราง · mutation ผ่าน RPC · public projection ด้วย view/RPC |
| Ledger | inventory_events (มี) · exp_events (ใหม่) · wallet_events (Phase 4) |
| Naming | snake_case · `code` เป็น natural key · ห้าม reuse code |
| Migration | ทุกอย่างมี up/down + dry run + rollback (ตาม MASTER RULE) |
| Audit | admin mutation ทุกตัวบันทึก (Phase Admin — อนาคต ยังไม่เริ่ม) |

## 23) Roadmap (ลำดับแนะนำ)

| ลำดับ | ระยะ | เหตุผล |
|---|---|---|
| 1 | **Canon Revision** | ✅ C1/C2 = Canon V1.2 แล้ว · C3–C6 ยังค้าง |
| 2 | **Reader Experience** | ประสบการณ์ผู้อ่านเป็นแกนแรก |
| 3 | **Novels Reader (N1)** | catalog/detail/reader/progress/bookmark |
| 4 | **Profile V2** | ใช้ข้อมูลที่มี + public projection |
| 5 | **Achievements** | exp_events + achievements |
| 6 | **Community Foundation** | posts/reports/moderation |
| 7 | **Creator Program** | applications/tracks (เปิดเมื่อ moderation พร้อม) |
| 8 | **Feed** | follows/reactions/bookmarks |
| 9 | **Creator Studio** | editor/publish |
| 10 | **Music** | หลังตัดสินลิขสิทธิ์ |
| 11 | **Wallet** | Phase 4 |
| 12 | **Marketplace** | Phase 5 |
| 13 | **Chat** | ความเสี่ยงสูงสุด |

> **หมายเหตุการวางเฟส:** ตาม Canon V1.2 — Phase 3C = Inventory Actions, Phase 3D = World Foundation, Phase 4 = Wallet, Phase 5 = Marketplace
> ลำดับ content ข้างบนเป็น "ลำดับความพร้อม" — ส่วน **World (3D)** ตามเลขเฟสอยู่ก่อน Wallet(4)/Marketplace(5) และต้องทำแบบ Server-Authoritative

> Admin Console/Audit/Rules = **roadmap อนาคต** ตามคำสั่ง — ยังไม่เริ่ม

## 24) Risks

| # | ความเสี่ยง | ระดับ | จัดการ |
|---|---|---|---|
| R1 | Canon numbering ขัด (C1) | สูง | แก้ก่อนเริ่ม Phase |
| R2 | World save localStorage (C2) | สูง | Server-authoritative |
| R3 | profiles SELECT เฉพาะ authenticated → public profile ทำไม่ได้ง่าย | สูง | view/RPC projection |
| R4 | inventory read-own → showcase ข้ามคนทำไม่ได้ | สูง | public projection |
| R5 | EXP ไม่มี ledger/สูตร | กลาง | exp_events + กำหนดสูตร |
| R6 | ไม่มี rate limit | สูง(ก่อน public) | เพิ่มก่อนเปิดเขียน |
| R7 | Studio subdomain cookie (C6) | กลาง | ตัดสินก่อน Studio |
| R8 | ลิขสิทธิ์/Storage เพลง | สูง | นโยบายก่อน Music |
| R9 | Monetization ก่อน Wallet | สูง | บล็อกใน roadmap |

## 25) Recommendations (ต้องตัดสินก่อนลงมือ)

- **D-1:** ✅ ตัดสินแล้ว — 3C = Inventory Actions, 3D = World Foundation (ดู `CANON_DECISIONS.md` D-C1)
- **D-2:** ✅ ตัดสินแล้ว — Server-Authoritative World; localStorage = cache (ดู `CANON_DECISIONS.md` D-C2)
- **D-3:** อนุมัติโมเดล Tier+Track (§4)
- **D-4:** กำหนดสูตร EXP/Level (เจ้าของ)
- **D-5:** เรียงลำดับเริ่มจาก Profile V2 → Novels N1 ตาม §23
- **D-6:** ก่อนเปิด Creator สาธารณะ ต้องมี Moderation + Rate limit

---

*เอกสารนี้เป็น Master Blueprint (Documentation Only) — ยังไม่มีการแก้ code/SQL/migration/commit/deploy*
