## PHASE 3C.0 — WORLD FOUNDATION ANALYSIS
**Analysis Only — ยังไม่แก้ Database / ยังไม่เขียนโค้ด / ยังไม่ Commit**

นี่คือ Canon ที่จะใช้เป็นตัวตั้งต้นของทุกเฟส 3C.1 - 3C.3 ต่อไป ถ้า Canon นี้ไม่นิ่ง หน้า `/world` จะรื้อทีหลังแน่นอน

---

## 1. World Canon

### โลกมี 7 Zones

| Code | Name | Unlock Level | Concept |
| --- | --- | --- | --- |
| `STARTER_VILLAGE` | Starter Village | 1 | จุดเริ่มเกม ทุกคนเข้าได้ |
| `FARMING_VALLEY` | Farming Valley | 3 | ฟาร์ม / ปลูก / เลี้ยงสัตว์ |
| `COMMERCE_DISTRICT` | Commerce District | 5 | ร้านค้า / ตลาด / แลกเปลี่ยน |
| `CREATOR_CITY` | Creator City | 7 | บ้านครีเอเตอร์ / แกลเลอรี่ / สตูดิโอ |
| `CRYSTAL_HIGHLANDS` | Crystal Highlands | 10 | ที่ดินหายาก / วิวพิเศษ |
| `ROYAL_CAPITAL` | Royal Capital | 15 | ที่ดินพรีเมียม / ศูนย์กลาง |
| `DIVINE_ISLAND` | Divine Island | 20 | เกาะเทพ / จำกัดจำนวน / End-game |

**กฎ Canon:**
- Zone ไม่ลบ ใช้ `is_active = false` แทน
- `unlock_level` คือ Level ของ Player ไม่ใช่ Level ของที่ดิน
- ถ้า Player ยังไม่ถึง Level จะเห็น Zone แต่ซื้อไม่ได้ สถานะ = `locked`

### Plots

- 1 Plot = 1 แปลงที่ดินในโลก
- `plot_code` คือรหัสที่คนเห็น เช่น `A1`, `F3`, `C6` ห้ามซ้ำทั้งโลก
- `size`: `S` / `M` / `L` / `XL`
  - `S` = Small, `build_limit = 1`
  - `M` = Medium, `build_limit = 2`
  - `L` = Large, `build_limit = 4`
  - `XL` = Extra Large, `build_limit = 6`
- `price` หน่วยเป็น Gold เท่านั้นใน V1 ยังไม่มีเงินจริง
- `status` มี 4 ค่าเท่านั้น:
  - `available` = ซื้อได้
  - `owned` = มีเจ้าของแล้ว
  - `reserved` = จองไว้ชั่วคราว / กิจกรรม
  - `locked` = ยังไม่เปิดขาย

### Land Ownership

- Player 1 คน ซื้อ Plot เดิมซ้ำไม่ได้ — กันด้วย `unique(user_id, plot_id)` ใน `player_properties`
- Plot 1 แปลง มีเจ้าของได้ 1 คนเท่านั้นในเวลาเดียวกัน — กันด้วย `owner_id` ใน `world_plots`
- ขายต่อ / โอนที่ดิน **ยังไม่มีใน V1** ตัดออกก่อน อย่าเพิ่งออกแบบ
- ถ้าจะลบการซื้อ ต้องลบทั้ง 2 ที่พร้อมกัน: `player_properties` + เคลียร์ `owner_id` ใน `world_plots` กลับเป็น `available`

### Building Types

V1 มีแค่นี้ก่อน อย่าเพิ่ม:

- `HOUSE` — บ้านหลัก นับ 1 ช่องสร้าง
- `FARM` — แปลงฟาร์ม ใช้ได้เฉพาะ Farming Valley + Starter Village
- `SHOP` — ร้านค้า ใช้ได้เฉพาะ Commerce District + Creator City
- `STUDIO` — สตูดิโอ ใช้ได้เฉพาะ Creator City
- `GARDEN` — สวนตกแต่ง สร้างได้ทุก Zone
- `DECOR` — ของตกแต่ง ไม่นับ `build_limit` ใน V1.1 ค่อยแยก

**Placement Rules:**
1. สร้างได้เฉพาะ Plot ที่ตัวเองเป็นเจ้าของ
2. จำนวน Building ใน Plot ต้องไม่เกิน `build_limit` ของ Plot นั้น
3. Building ต้องอยู่ใน Zone ที่อนุญาต เช่น `SHOP` สร้างใน Starter Village ไม่ได้
4. 1 Plot มี `HOUSE` ได้แค่ 1 หลัง
5. ลบ Building แล้วคืนช่องสร้างทันที

### Travel Rules

- เดินทางระหว่าง Zone ได้ตลอด ถ้า Unlock แล้ว
- ถ้ายังไม่ Unlock จะเห็นเป็นเงา + แสดง `ต้องการ Level X`
- ไม่มีค่าเดินทางใน V1
- ไม่มี Cooldown ในการย้าย Zone ใน V1

---

## 2. Buy Plot Flow — Canon

นี่คือ Flow เดียวที่ถูกต้อง ห้ามทำแบบอื่น:

1. User กด Plot ที่ `status = available`
2. เปิด Modal แสดง: Plot / Zone / Size / Price / Owner = None
3. เช็ค 3 อย่างก่อนซื้อ:
   - Player Level >= `unlock_level` ของ Zone
   - Plot ยัง `available` อยู่
   - Player มี Gold >= `price`
4. ถ้าผ่าน → สร้าง `player_properties` + อัปเดต `world_plots` เป็น `owned` + `owner_id = user_id` + หัก Gold
5. ถ้าไม่ผ่าน → แสดงเหตุผลเดียวชัดๆ เช่น `Gold ไม่พอ` / `Level ยังไม่ถึง` / `Plot นี้มีเจ้าของแล้ว`
6. หลังซื้อสำเร็จ Plot เปลี่ยนเป็น `🏠 Owned` ทันที ไม่ต้อง Refresh

**สำคัญ:** ขั้นตอนที่ 4 ต้องทำใน Transaction เดียวกัน ห้ามแยก insert กับ update คนละรอบ เดี๋ยวซื้อซ้ำได้

---

## 3. Map UI Wireframe — V1

Route: `/world`

Layout ที่จะทำใน 3C.2 แบบ Mock ก่อน:

```
┌────────────────────────────┐
│ WORLD MAP                  │
├────────────────────────────┤
│ Starter Village            │
│                │
│                │
│                            │
│ Farming Valley             │
│                │
│                │
│                            │
│ Creator City               │
│                │
│                │
└────────────────────────────┘
```

**Plot Card:**
- แสดง `A1`
- แสดง `Starter Village`
- แสดง `100 Gold`
- แสดง `Available` / `Owned` / `Locked`

**Buy Modal:**
```
Buy Plot
Plot: A1
Zone: Starter Village
Size: Small
Price: 100 Gold
Owner: None
[Cancel] [Buy Plot]
```

> Error ที่เจอ `PlotCard is not defined` เกิดเพราะใน 3C.2 เราจะยังไม่สร้าง Component จริง ให้ทำ Mock ในไฟล์เดียวของหน้า `/world` ไปก่อน อย่าแยก Component จนกว่าจะเข้า 3C.3

---

## 4. RLS Design — สำหรับ 3C.3

- `world_zones` : ทุกคนอ่านได้ `SELECT` แม้ยังไม่ Login ก็เห็นแผนที่ได้
- `world_plots` : ทุกคนอ่านได้ `SELECT` เพื่อเห็นว่าแปลงไหนว่าง
- `player_properties` : อ่านได้เฉพาะของตัวเอง + เจ้าของ Plot คนอื่นเห็นแค่ว่า `owned` แต่ไม่เห็น `user_id` ของคนอื่นใน UI
- `player_buildings` : อ่านได้เฉพาะของตัวเอง
- `INSERT / UPDATE` ของ `world_plots` / `player_properties` / `player_buildings` : ต้องผ่าน Auth เท่านั้น ห้ามให้ Client update ตรง ให้ผ่าน Function / Server Action

---

## 5. Migration Plan

ลำดับที่ถูกต้อง ห้ามสลับ:

1. สร้าง `world_zones`
2. Seed 7 Zones
3. สร้าง `world_plots`
4. Seed Plots ตัวอย่าง Zone ละ 6 แปลงก่อน: `A1-A6`, `F1-F6`, `C1-C6`
5. สร้าง `player_properties`
6. สร้าง `player_buildings`
7. เปิด RLS + Policy
8. ทดสอบซื้อด้วย User ทดสอบ 1 คน

## 6. Rollback Plan

ถ้าพัง ให้ถอยแบบนี้ ไม่ต้องลบทั้งฐานข้อมูล:

1. ปิดหน้า `/world` ชั่วคราว
2. ลบข้อมูลทดสอบใน `player_buildings` → `player_properties`
3. Reset `world_plots` กลับเป็น `available`, `owner_id = null`
4. ถ้า Schema ผิด ให้ Drop ตารางตามลำดับย้อนกลับ: `player_buildings` → `player_properties` → `world_plots` → `world_zones`

---

## สรุป Phase 3C.0

ตอนนี้ Canon จบแล้ว ✅
ขั้นตอนต่อไปที่แนะนำคือ:

**Phase 3C.1** — เอา Schema 4 ตารางนี้ไปสร้างใน Supabase
**Phase 3C.2** — ทำหน้า `/world` แบบ Mock Data + Fake Buy Dialog อย่างเดียว
**Phase 3C.3** — ค่อยเชื่อม Database จริง

อยากให้ต่อเลยไหม? บอกว่า **“ต่อ 3C.1 สร้าง Schema”** เดี๋ยวจะทำ Prompt สำหรับ Cline แบบ copy ไปวางได้เลย