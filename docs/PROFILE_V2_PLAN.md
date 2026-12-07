# DIVAPARADISES.COM — PROFILE V2 PLAN

> **สถานะ:** 📘 เอกสารวางแผน (Documentation Only — No Implementation)
> **เวอร์ชัน:** 1.0 · **วันที่:** 2026-12-07
> **แนวคิด:** Facebook Profile + Game Character Profile + Creator Portfolio
> **อ้างอิง:** `CREATOR_PLATFORM_MASTER_PLAN.md` §5/§6/§7 · `inventory-item-canon.md` · `20261203-profiles-2a1-up.sql`
> **เป้าหมาย:** โปรไฟล์เดียวที่แสดงทั้งตัวตนนักอ่าน/ผู้เล่น/นักสร้างสรรค์

---

## 1) Concept

โปรไฟล์ DIVAPARADISES รวม 3 มุม:
1. **Social (Facebook):** ชื่อ, รูป, ปก, bio, followers, activity
2. **Game Character:** Level, EXP, Rank, Badges, Titles, Achievements
3. **Creator Portfolio:** ผลงาน (นิยาย/เพลง/Tarot), สถิติ, track

---

## 2) Current State (จาก DB + code จริง)

| ฟิลด์ | สถานะ |
|---|---|
| display_name, username, avatar_url, cover_url, bio, country, gender, phone, date_of_birth(+visibility) | ✅ มีใน `profiles` |
| level, exp, points | ✅ มี (ผู้ใช้เขียนไม่ได้) |
| สิทธิ์อ่าน `profiles` | SELECT เฉพาะ `authenticated` (ยังไม่มี public profile) |
| Badge/Title/Avatar frame | ⚠️ อยู่ใน inventory แต่ยังไม่ seed title/avatar |
| Achievements / Followers / Stats | ❌ ยังไม่มี |

> **ข้อจำกัดหลัก:** RLS ของ `profiles` อนุญาตเฉพาะ authenticated → หน้าโปรไฟล์สาธารณะต้องมี public projection

---

## 3) Layout (Wireframe)

```text
┌───────────────────────────────────────────────┐
│  COVER IMAGE                                   │
│   [Avatar+Frame]  Display Name  @username      │
│                   [Title]  [Track badge]       │
│                   Level ■ EXP ▓▓▓░  Rank       │
├───────────────────────────────────────────────┤
│  Bio · Country · Joined                        │
│  Stats: Novels · Tracks · Followers · Following│
├──────────────┬────────────────────────────────┤
│ Badges (equip)│ Inventory Showcase (cards)     │
│ Achievements  │ Recent Activity (feed-lite)    │
└──────────────┴────────────────────────────────┘
```

---

## 4) Field → Data Source Mapping

| ส่วน | แหล่งข้อมูล | ต้องเพิ่ม |
|---|---|---|
| Avatar / Cover / Bio | `profiles` | — (ใช้ Storage ที่มี) |
| Level / EXP | `profiles.level/exp` | exp_events + RPC (ยังไม่มีกลไกเพิ่ม) |
| Creator Rank / Track | `creator_tracks` | ตารางใหม่ |
| Badges / Titles / Avatar frame | `inventory_items` (`is_equipped`) | seed title/avatar |
| Achievements | `user_achievements` | ตารางใหม่ |
| Inventory Showcase | `inventory_items` (เลือกแสดง) | public projection |
| Recent Activity | `posts`/activity | รอ Feed |
| Creator Statistics | novels/music counts | รอเนื้อหา |
| Followers / Following | `follows` | ตารางใหม่ |

---

## 5) Achievements & Badges Display

- **Badges:** แสดงเฉพาะที่ `is_equipped` (จาก inventory) — 1 ชิ้น/หมวด
- **Titles:** แสดงใต้ชื่อ (1 ชิ้น, `is_equipped`)
- **Avatar frame:** กรอบรูป — ห้ามเขียนทับ `profiles.avatar_url`
- **Achievements:** grid พร้อมสถานะปลดล็อก/ยังไม่ปลดล็อก (จาก `user_achievements`)
- **กติกา:** ของที่ `is_active=false` ไม่แสดง

---

## 6) Inventory Showcase

- ผู้ใช้เลือกได้ว่าจะแสดงไอเทมใดบนโปรไฟล์ (collectible/gift/badge)
- **ต้องมี public projection:** view/RPC `get_public_profile(username)` คืนเฉพาะคอลัมน์ปลอดภัย + ของที่เลือกแสดง
- **ห้าม** เปิด RLS ของ `inventory_items` ให้อ่านของคนอื่นตรง ๆ
- ตัวเลือก "ซ่อน/แสดง" เก็บในตาราง `profile_showcase(user_id, item_id, slot)` (อ่านอย่างเดียวต่อสาธารณะผ่าน projection)

---

## 7) Recent Activity

- ระยะแรก: activity จาก content (เผยแพร่นิยาย/เพลง) — read-only
- ระยะหลัง: ผูกกับ Feed/Community (posts, reactions)
- RLS: activity สาธารณะอ่านได้, activity ส่วนตัว read-own

---

## 8) Creator Statistics

| สถิติ | ที่มา (อนาคต) |
|---|---|
| จำนวนนิยาย/ตอน | novels/chapters |
| จำนวนเพลง/อัลบั้ม | music |
| Followers / Following | follows |
| Level / EXP / Rank | profiles + creator_tracks |
| Achievements ปลดล็อก | user_achievements |

---

## 9) Future Social Features (บันทึกไว้ ไม่ทำใน V1)

| ฟีเจอร์ | เงื่อนไข |
|---|---|
| Followers / Following | `follows` + counter |
| Feed บนโปรไฟล์ | Feed infra |
| Comments บน activity | Moderation |
| DM ถึง creator | Chat + Moderation |
| Public profile (ไม่ต้อง login) | public projection + anon RLS policy |

---

## 10) Roadmap (ย่อย)

| ขั้น | งาน | ผลลัพธ์ |
|---|---|---|
| PV1 | Public profile projection (view/RPC) + หน้า `/u/[username]` | โปรไฟล์ดูได้ (จำกัดคอลัมน์) |
| PV2 | Badges/Titles/Avatar frame จาก `is_equipped` | แสดงของที่สวม |
| PV3 | Achievements + Grid | แสดง achievement |
| PV4 | Inventory showcase + `profile_showcase` | เลือกแสดงของ |
| PV5 | EXP/Level ledger (`exp_events`) + Rank | Level ขยับได้จริง |
| PV6 | Followers/Following + Recent Activity (ผูก Feed) | โปรไฟล์โซเชียล |

> เรียงตาม Master Plan §23 (Profile V2 = ลำดับ 1)

---

## 11) Required Database Objects (เสนอ — ยังไม่สร้าง)

```text
creator_tracks        (user_id, track, status, approved_by, approved_at, note)
achievements          (code, name, description, icon_url, category)
user_achievements     (user_id, achievement_id, unlocked_at) PK(user_id,achievement_id)
profile_showcase      (user_id, item_id, slot) PK(user_id,item_id)
follows               (follower_id, following_id, created_at) PK(...)
exp_events            (user_id, delta, reason, ref_type, ref_id, created_at)
public_profiles       VIEW/RPC (ปลอดภัย: ไม่มี email/phone/DOB ถ้า private)
```

**หมายเหตุ:** objects เหล่านี้เป็น *ข้อเสนอ* — ต้องผ่าน Analysis → Approval → Migration (ตาม `MASTER RULE.md`) ก่อนสร้างจริง

---

## 12) Risks

| # | ความเสี่ยง | ระดับ | จัดการ |
|---|---|---|---|
| R1 | `profiles` SELECT เฉพาะ authenticated | สูง | public projection (RPC/view) |
| R2 | PII รั่วในโปรไฟล์สาธารณะ | สูง | whitelist คอลัมน์ + เคารพ visibility |
| R3 | inventory read-own ข้ามคนไม่ได้ | สูง | projection + `profile_showcase` |
| R4 | EXP ไม่มี ledger | กลาง | exp_events ก่อน PV5 |
| R5 | Achievement ปลดล็อกซ้ำ/ไม่ atomic | กลาง | unique + RPC |
| R6 | Title/Avatar ยังไม่ seed | ต่ำ | seed ก่อน PV2 |

---

## 13) Recommendation

เริ่ม **PV1 (public projection + `/u/[username]`)** และ **PV2 (badge/title จาก is_equipped)** ก่อน — ใช้ข้อมูลที่มีอยู่แล้วและไม่ต้องรอระบบใหม่ ส่วน PV5 (EXP ledger) และ PV6 (social) ทำภายหลังเมื่อมี infrastructure รองรับ

---

*เอกสารนี้เป็นแผน (Documentation Only) — ยังไม่มีการแก้ code/SQL/migration/commit/deploy*
