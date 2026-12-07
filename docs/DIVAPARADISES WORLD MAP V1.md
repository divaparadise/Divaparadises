🗺️ DIVAPARADISES WORLD MAP V1
Wireframe Concept (SimCity + The Sims + Township + Hay Day)

ผมแนะนำให้ V1 เป็น แผนที่กระดาน (Board Map) ก่อน เพราะพัฒนาเร็ว ดูแลง่าย และต่อยอดเป็น 2D/3D ภายหลังได้

🌍 หน้า World Map
Plain Text
┌────────────────────────────────────────────┐
│ DIVAPARADISES WORLD MAP │
│ Coins: 10,500 Gems: 250 Energy: 100 │
├────────────────────────────────────────────┤
│ [World] [Inventory] [Market] [Quests] │
├────────────────────────────────────────────┤
│ │
│ STARTER VILLAGE FARMING VALLEY │
│ │
│ A1 A2 A3 F1 F2 F3 │
│ A4 A5 A6 F4 F5 F6 │
│ │
│ │
│ CREATOR CITY COMMERCE DISTRICT │
│ │
│ C1 C2 C3 M1 M2 M3 │
│ C4 C5 C6 M4 M5 M6 │
│ │
│ │
│ CRYSTAL HIGHLANDS ROYAL CAPITAL │
│ │
│ H1 H2 H3 R1 R2 R3 │
│ H4 H5 H6 R4 R5 R6 │
│ │
│ │
│ DIVINE ISLAND │
│ │
│ D1 D2 D3 │
│ D4 D5 D6 │
│ │
└────────────────────────────────────────────┘
📍 ระบบ Plot

ทุกช่องในแผนที่

Plain Text
A1
 
A2
 
B5
 
D3

คือ

Plain Text
World Plot
ตัวอย่าง Plot
JSON
{
"plot_code": "A1",
"zone": "STARTER_VILLAGE",
"size": "small",
"owner_id": null,
"price": 100,
"status": "available"
}
เมื่อกดที่ Plot
Plain Text
┌──────────────────────────────┐
│ Plot A1 │
├──────────────────────────────┤
│ Zone: Starter Village │
│ Size: Small │
│ Price: 100 Coins │
│ Build Limit: 1 │
│ Status: Available │
├──────────────────────────────┤
│ [Buy Plot] │
└──────────────────────────────┘
🏠 หลังซื้อที่ดิน

ช่องจะเปลี่ยน

จาก

Plain Text
A1

เป็น

Plain Text
🏠 A1

หรือ

Plain Text
🌾 A1
 
🛒 A1
 
🎵 A1

ตามประเภทอาคาร

🏡 Build Menu
Plain Text
┌──────────────────────┐
│ BUILD MENU │
├──────────────────────┤
│ 🏠 Small House │
│ 🏠 Medium House │
│ 🏰 Castle │
│ 🌾 Farm │
│ 🌲 Orchard │
│ 🛒 Shop │
│ 🎵 Music Studio │
│ 📖 Writer Studio │
└──────────────────────┘
🎨 Layout เมื่อมีบ้าน
Plain Text
┌─────────PLOT A1──────────┐
│ │
│ 🏠 │
│ │
│ 🌳 🪑 │
│ │
│ 📦 Storage │
│ │
└───────────────────────────┘
🪑 โหมดตกแต่ง (Decoration Mode)

คล้าย The Sims

Plain Text
┌─────────────────────────┐
│ Decoration Mode │
├─────────────────────────┤
│ WOODEN_BED │
│ ROYAL_BED │
│ FIREPLACE │
│ GRAND_PIANO │
│ MAGIC_BOOKSHELF │
└─────────────────────────┘

สามารถ

Plain Text
Place
 
Move
 
Rotate
 
Store

ได้

🌱 Farming Mode

เมื่อสร้างฟาร์ม

Plain Text
┌─────────────────────────┐
│ FARM A1 │
├─────────────────────────┤
│ 🌱 🌱 🌱 🌱 🌱 │
│ 🌱 🌱 🌱 🌱 🌱 │
│ 🌱 🌱 🌱 🌱 🌱 │
│ 🌱 🌱 🌱 🌱 🌱 │
└─────────────────────────┘

เมื่อกดแปลง

Plain Text
Plant Crop
 
- Carrot
- Potato
- Corn
- Tomato
- Strawberry
🐾 Pet Area
Plain Text
┌───────────────────┐
│ Pets │
├───────────────────┤
│ 🐱 Cat │
│ 🐶 Dog │
│ 🐰 Rabbit │
│ 🦄 Unicorn │
│ 🐉 Dragon Pet │
└───────────────────┘
🛒 Marketplace Zone

อนาคต

Plain Text
M1
 
M2
 
M3

จะเป็น

Plain Text
Player Shops

ซื้อขาย

Plain Text
Furniture
 
Seeds
 
Badges
 
Collectibles
🏙️ Zone Progression

เริ่มต้น

Plain Text
Starter Village

↓

เลเวล 5

Plain Text
Farming Valley

↓

เลเวล 10

Plain Text
Commerce District

↓

เลเวล 20

Plain Text
Creator City

↓

เลเวล 30

Plain Text
Crystal Highlands

↓

เลเวล 40

Plain Text
Royal Capital

↓

เลเวล 50

Plain Text
Divine Island
📊 World Canon V1
Zone	Plots
Starter Village	36
Farming Valley	36
Commerce District	36
Creator City	36
Crystal Highlands	36
Royal Capital	36
Divine Island	24

รวม

Plain Text
240 World Plots
Canon Recommendation

ผมแนะนำแยกฐานข้อมูลเพิ่มในอนาคต

Plain Text
world_zones
 
world_plots
 
player_properties
 
player_buildings
 
player_farm_plots
 
player_pets

แยกจาก

Plain Text
inventory_items

อย่างชัดเจน

เพื่อให้ DIVAPARADISES เติบโตเป็น

Plain Text
The Sims
+
SimCity
+
Hay Day
+
Creator Economy Platform

ได้ในอนาคตอย่างเป็นระบบ 🚀🌍👑✨