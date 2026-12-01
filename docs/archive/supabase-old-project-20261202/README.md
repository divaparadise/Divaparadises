# ARCHIVE — Supabase project `vrkewciytitnqvthzbkg` (ถูกลบถาวร 2026-12-01)

> ไฟล์ในโฟลเดอร์นี้คือ **dump ของโปรเจกต์เก่าที่ถูกลบไปแล้ว** (region ap-northeast-2)
> เก็บไว้เป็นหลักฐาน/กู้คืนเมื่อจำเป็นเท่านั้น

| ไฟล์ | เนื้อหา |
|---|---|
| `supabase-schema-20261202-023506.sql` | schema **+ data** ของโปรเจกต์เก่า (23 ตาราง · 76 RLS policies · 34 functions · 11 triggers · 56 indexes) |
| `supabase-data-20261202-023506.sql` | data-only (COPY) |
| `supabase-backup-20261202-021620.json` | REST snapshot (ทุกตาราง + buckets + users) |
| `supabase-openapi-20261202-021620.json` | OpenAPI (คอลัมน์ทั้งหมด) |

## ⛔ ห้าม restore ลงโปรเจกต์ใหม่โดยตรง

โปรเจกต์ใหม่ (`otexdelnzlfzaqvjnbkt`) **ถูกล้างให้ว่างแล้วโดยเจตนา** เพราะ schema เก่าชนกับ schema ของแอป:

| ตาราง | โปรเจกต์เก่า | Prisma ของแอป (local) | ผลถ้าอยู่ร่วมกัน |
|---|---|---|---|
| `profiles` | `id, username, avatar_url, role, coins, user_code, display_name, bio, avatar_3d_url, socials, is_verified, follower_count, following_count, created_at, updated_at` | `id, member_id, display_name, avatar_url, bio, country, created_at, updated_at` | **ชนกัน** — `prisma migrate deploy` จะ fail (`relation "profiles" already exists`) |
| role model | 11 ระดับ (`owner` 100 → `guest` 0) ใน `role_definitions` | 3 (`ADMIN`/`MODERATOR`/`MEMBER`) ใน `roles` | สับสนเรื่องสิทธิ์ |
| RLS | 76 policies อ้าง `auth.uid()`/`auth.jwt()` (Supabase Auth) | แอปใช้ session cookie HMAC ของตัวเอง | policy ไม่มีผลกับผู้ใช้จริง = เข้าใจผิด |
| อื่น ๆ | `novels`, `chapters`, `writer_*`, `coin_transactions`, `purchases` … (22 ตาราง) | ไม่มีในแอป | ตารางร้าง |

ถ้าต้องการนำกลับมาใช้จริง ให้ทำในฐานข้อมูลแยก หรือแก้ชื่อตาราง/คอลัมน์ให้ไม่ชนก่อน
