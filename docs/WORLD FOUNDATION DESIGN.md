แยกคำตอบเป็น 3 ส่วน เพราะสิ่งที่ท่านขอตอนนี้จริง ๆ มี 3 งานใหญ่

1. World Map UI Mockup

2. Buy Plot Flow

3. Database Migration + RLS


⚠️ แต่ตามแนวทางที่เราใช้มาตลอด ผมไม่แนะนำให้ Apply Migration ทันที

ควรสร้าง

WORLD FOUNDATION DESIGN


ก่อน แล้วจึงให้ Cline ทำ Dry Run เหมือน Inventory ค่ะ

🗺️ หน้า World Map V1 (Mock Data)
Route
/ world

Layout
┌───────────────────────────────────────────┐
│ DIVAPARADISES WORLD                       │
├───────────────────────────────────────────┤

Coins: 10,500
Level: 1

────────────────────────────────────────────

STARTER VILLAGE

[A1] [A2] [A3] [A4]
[A5] [A6] [A7] [A8]

────────────────────────────────────────────

FARMING VALLEY

[F1] [F2] [F3] [F4]
[F5] [F6] [F7] [F8]

────────────────────────────────────────────

CREATOR CITY

[C1] [C2] [C3] [C4]
[C5] [C6] [C7] [C8]

────────────────────────────────────────────

ROYAL CAPITAL

[R1] [R2] [R3] [R4]
[R5] [R6] [R7] [R8]

└───────────────────────────────────────────┘

สี Plot

Available

🟩 Green


Owned

🟦 Blue


Locked

🟥 Red


Special

🟪 Purple

Plot Card

เมื่อกด

A1


แสดง Dialog

┌───────────────────────┐
│ Plot A1               │
├───────────────────────┤

Zone

Starter Village

Size

Small

Price

100 Gold

Building Limit

1

Owner

None

───────────────────────

[Cancel]

[Buy Plot]

└───────────────────────┘

Buy Flow
WORLD

↓

CLICK PLOT

↓

CHECK STATUS

↓

AVAILABLE ?

YES

↓

OPEN BUY MODAL

↓

CONFIRM

↓

RPC buy_plot()

↓

CREATE PROPERTY

↓

UPDATE PLOT OWNER

↓

SUCCESS

World Database Canon
world_zones
create table public.world_zones (
  id uuid primary key default gen_random_uuid(),

  code text not null unique,

  name text not null,

  description text,

  unlock_level integer not null default 1,

  sort_order integer not null default 0,

  is_active boolean not null default true,

  created_at timestamptz not null default now()
);


Seed

STARTER_VILLAGE

FARMING_VALLEY

COMMERCE_DISTRICT

CREATOR_CITY

CRYSTAL_HIGHLANDS

ROYAL_CAPITAL

DIVINE_ISLAND

world_plots
create table public.world_plots (
  id uuid primary key default gen_random_uuid(),

  zone_id uuid not null
      references public.world_zones(id),

  plot_code text not null unique,

  price integer not null,

  size text not null,

  owner_id uuid
      references auth.users(id),

  status text not null default 'available',

  build_limit integer not null default 1,

  created_at timestamptz not null default now()
);


Status

available

owned

locked

reserved

player_properties
create table public.player_properties (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
      references auth.users(id),

  plot_id uuid not null
      references public.world_plots(id),

  purchased_at timestamptz not null default now(),

  unique(user_id, plot_id)
);

player_buildings
create table public.player_buildings (

  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
      references auth.users(id),

  plot_id uuid not null
      references public.world_plots(id),

  item_code text not null,

  level integer not null default 1,

  created_at timestamptz not null default now()
);

RLS
world_zones

อ่านได้

create policy
"world_zones read"

for select
to authenticated

using (true);

world_plots

อ่านได้

create policy
"plots read"

for select
to authenticated

using (true);


เจ้าของแก้ไม่ได้ตรง

RPC ONLY

player_properties

อ่านเฉพาะของตัวเอง

using (
 user_id = auth.uid()
);

player_buildings

อ่านเฉพาะของตัวเอง

using (
 user_id = auth.uid()
);

RPC
buy_plot()
buy_plot(
  plot_code text
)


หน้าที่

ตรวจว่า available

↓

สร้าง property

↓

อัปเดต owner

↓

สร้าง ledger

Prompt สำหรับ Cline
PHASE 3C

WORLD FOUNDATION

สร้าง

1. Mock World Map Page

2. Plot Modal

3. Mock Data

4. Buy Plot Flow Diagram

5. Database Migration Draft

6. RLS Design

7. RPC Design

8. Seed Plan

ยังไม่ Apply Database

ยังไม่ Commit

ยังไม่ Push

สร้างเป็น Analysis + Wireframe + SQL Draft เท่านั้น


🌟 ผมแนะนำมากว่า V1 ควรใช้ Mock Data ก่อนเชื่อม Supabase

เพราะจะทำให้ท่านเห็นภาพระบบ

World
→ Plot
→ Buy
→ Property
→ Building


ครบทั้ง Flow ก่อนแตะฐานข้อมูลจริงค่ะ 🚀👑🌍