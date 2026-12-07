# 📜 DIVAPARADISES
# WORLD AND INVENTORY FOUNDATION CANON V1.2

**Status:** Official Canon  
**Version:** 1.2  
**Project:** DIVAPARADISES.COM  
**Canonical File:** WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md  
**Supersedes:** WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md  
**Last Updated:** 2026-12-07  
**Scope:**

- Inventory Foundation
- World Foundation
- Housing Foundation
- Farming Foundation
- Pet Foundation
- Save System Foundation
- Future Wallet Integration
- Future Marketplace Integration

---

# Table of Contents

- [1. Vision](#1-vision)
- [2. Core Principles](#2-core-principles)
- [3. Domain Separation](#3-domain-separation)
- [4. World Structure](#4-world-structure)
- [5. World Zones](#5-world-zones)
- [6. Plot System](#6-plot-system)
- [7. Property Ownership](#7-property-ownership)
- [8. Housing System](#8-housing-system)
- [9. Decoration System](#9-decoration-system)
- [10. Farming System](#10-farming-system)
- [11. Pet System](#11-pet-system)
- [12. Inventory Foundation](#12-inventory-foundation)
- [13. Inventory Categories](#13-inventory-categories)
- [14. Item Rarity System](#14-item-rarity-system)
- [15. Currency Model](#15-currency-model)
- [16. Item Canon Rules](#16-item-canon-rules)
- [17. Inventory Seed Canon](#17-inventory-seed-canon)
- [18. Save System](#18-save-system)
- [19. Save Protection](#19-save-protection)
- [20. Import and Export](#20-import-and-export)
- [21. World User Interface](#21-world-user-interface)
- [22. Buy Plot Flow](#22-buy-plot-flow)
- [23. Database Foundation](#23-database-foundation)
- [24. Roadmap](#24-roadmap)
- [25. Canon Consistency Rules](#25-canon-consistency-rules)
- [26. Official Decisions](#26-official-decisions)
- [27. Official Status](#27-official-status)

---

# 1. Vision

DIVAPARADISES is a combination of:

```text
Creator Economy
+
Virtual World
+
Life Simulation
+
Inventory Management
+
Housing System
+
Farming System
+
Future Marketplace
```

Inspired by:

- The Sims
- SimCity
- Hay Day
- Township
- Creator Economy Platforms

---

# 2. Core Principles

## Principle 1

Inventory and World are separate domains.

```text
Inventory Assets

≠

World Assets
```

---

## Principle 2

All ownership must be traceable.

```text
Inventory Ledger

→ inventory_events

Wallet Ledger

→ future wallet_events
```

---

## Principle 3

World Objects are instances.

Inventory items are definitions.

Example:

```text
WOODEN_BED

= Item Definition
```

while

```text
Bedroom Bed #123

= World Instance
```

---

## Principle 4

Future systems must not require major rewrites.

Inventory Foundation must support:

```text
Housing

Farming

Pets

Wallet

Marketplace

Trading
```

---

# 3. Domain Separation

## Inventory Domain

Handles:

```text
Gifts
Badges
Collectibles
Consumables
Novels
Music
Titles
Tickets
Avatars
```

---

## World Domain

Handles:

```text
Plots
Land
Houses
Buildings
Properties
World Objects
```

---

## Economy Domain

Handles:

```text
Wallet
Transactions
Marketplace
Trading
Auction
```

---

# 4. World Structure

World Name:

```text
DIVAPARADISES KINGDOM
```

The world consists of seven major zones.

---

# 5. World Zones

## STARTER_VILLAGE

Unlock:

```text
Free
```

Purpose:

```text
Starting Area
```

Features:

- Starter Houses
- Tutorials
- Basic Farming
- Community Area

---

## FARMING_VALLEY

Unlock Cost:

```text
1,000 Gold Coins
```

Bonus:

```text
+20% Crop Growth
```

---

## CREATOR_CITY

Unlock Cost:

```text
2,500 Gold Coins
```

Features:

- Writer Studios
- Music Studios
- Creator Hall
- Art Gallery

---

## COMMERCE_DISTRICT

Unlock Cost:

```text
5,000 Gold Coins
```

Features:

- Shops
- Marketplace Area
- Trading Area

---

## CRYSTAL_HIGHLANDS

Unlock Cost:

```text
7,500 Gold Coins
```

Features:

- Crystal Resources
- Rare Collectibles
- Event Rewards

---

## ROYAL_CAPITAL

Unlock Cost:

```text
10,000 Gold Coins
```

Features:

- Royal Buildings
- Seasonal Activities
- Premium Rewards

---

## DIVINE_ISLAND

Unlock Cost:

```text
25,000 Gold Coins
```

Features:

- Divine Content
- Mythic Rewards
- Legendary Housing

---

# 6. Plot System

Every map tile is called a:

```text
World Plot
```

Examples:

```text
A1
A2
A3

F1
F2
F3

C1
C2
C3
```

---

## Plot Status

```text
available

owned

locked

reserved
```

---

## Plot Sizes

```text
small

medium

large

premium

divine
```

---

# 7. Property Ownership

Flow:

```text
Buy Plot

↓

Own Property

↓

Construct Building

↓

Decorate

↓

Upgrade

↓

Expand
```

---

# 8. Housing System

## Houses

```text
SMALL_HOUSE
MEDIUM_HOUSE
LARGE_HOUSE
ROYAL_VILLA
FANTASY_CASTLE
WOODEN_CABIN
CRYSTAL_HOUSE
SKY_PALACE
```

---

## Housing Actions

```text
Build
Upgrade
Repair
Replace
Move
```

---

# 9. Decoration System

## Furniture Examples

```text
WOODEN_BED
ROYAL_BED
SIMPLE_TABLE
DINING_TABLE
MAGIC_BOOKSHELF
WOODEN_CHAIR
ROYAL_CHAIR
GOLDEN_CABINET
FIREPLACE
GRAND_PIANO
```

---

## Decoration Actions

```text
Place
Move
Rotate
Store
Remove
```

---

# 10. Farming System

## Farming Flow

```text
Seed

↓

Plant

↓

Grow

↓

Harvest

↓

Inventory

↓

Sell
```

---

## Seeds

```text
CARROT_SEED
POTATO_SEED
CORN_SEED
TOMATO_SEED
STRAWBERRY_SEED
APPLE_SEED
ORANGE_SEED
WATERMELON_SEED
PUMPKIN_SEED
GOLDEN_SEED
```

---

## Crops

```text
CARROT
POTATO
CORN
TOMATO
STRAWBERRY
APPLE
ORANGE
WATERMELON
PUMPKIN
GOLDEN_APPLE
```

---

# 11. Pet System

## Pets

```text
CAT
DOG
RABBIT
PARROT
HORSE
DRAGON_PET
PHOENIX_PET
FAIRY_PET
UNICORN_PET
CRYSTAL_WOLF
```

---

## Future Features

```text
Feed

Summon

Follow

Level Up

Breed
```

---

# 12. Inventory Foundation

Inventory Foundation uses:

```text
item_definitions

inventory_items

inventory_events
```

---

## Design Principles

```text
Catalog Layer

Ownership Layer

Ledger Layer
```

---

# 13. Inventory Categories

Official Categories:

```text
gift

badge

collectible

consumable

novel

music

title

ticket

avatar
```

---

## Explicitly Excluded

Not Inventory Categories:

```text
housing

land

pet

furniture

farming

currency
```

Reason:

```text
Belong to other domains
```

---

# 14. Item Rarity System

```text
common

uncommon

rare

epic

legendary

mythic

divine
```

---

# 15. Currency Model

Currencies do NOT belong to Inventory.

Currencies belong to Wallet Foundation.

Future Wallet Assets:

```text
GOLD_COIN

SILVER_COIN

FOUNDER_COIN

DIVA_TOKEN

ROYAL_TOKEN
```

Inventory may contain:

```text
Coin Collectibles

Commemorative Coins
```

Not spendable wallet balances.

---

# 16. Item Canon Rules

Every item must have:

```text
code

name

category

rarity

icon_url

sort_order
```

---

Rules:

```text
Item codes are immutable.

Item codes cannot be reused.

Deleted items become retired.

Items are never physically deleted.
```

---

# 17. Inventory Seed Canon

## Gifts

```text
gift_crown
gift_dragon
gift_fairy
gift_flower
gift_heart
gift_star
gift_birthday
gift_founder
gift_welcome
```

---

## Badges

```text
badge_owner
badge_verified
badge_early_member
```

---

## Collectibles

```text
collectible_founder_coin
collectible_divine_crystal
collectible_scene_dragon
collectible_scene_temple
collectible_scene_forest
```

---

## Consumables

```text
consumable_energy_potion
consumable_exp_potion
consumable_founder_blessing
```

---

Total:

```text
20 Seed Items
```

---

# 18. Save System

Storage Engine (v1.2 — Server-Authoritative):

```text
Supabase (Source of Truth)
```

> **เปลี่ยนแปลง v1.2 (C2):** World state เก็บที่ server เป็นตัวจริง — ไม่ใช้ localStorage เป็น primary save อีก

---

Authoritative Tables:

```text
world_zones
world_plots
player_properties
player_buildings
world_objects
```

---

Client Cache (localStorage) — UI เท่านั้น:

```text
world-view-cache   (camera / filters / last zone / layout)
```

> ห้ามใช้ localStorage เก็บ ownership หรือ placement authority

---

# 19. Save Protection

Server Persistence (ตัวจริง):

✅ Auto-persist ทุก world action (place / move / store / harvest / upgrade) ผ่าน RPC

Client Cache (localStorage):

✅ Camera / filters / last selected zone / UI layout

Disallowed:

❌ Export world assets

❌ Import world assets

❌ Export / Import currency

❌ Client-authoritative world state

Reset World:

✅ ทำผ่าน server (ต้องมีสิทธิ์) — คืนไอเทมเข้า inventory ตาม ledger

---

# 20. Import and Export

Allowed (UI Preferences only):

```text
Camera Settings
Layout Settings
Filters / Last Zone
```

---

Not Allowed (Server Authority):

```text
World Assets
Inventory Assets
Currency
```

---

Reason (v1.2 / C2):

```text
Server Authority — ป้องกันการโกง state และการขัดกับ inventory ledger
```

> **Deprecated (v1.2):** การ Export/Import ไฟล์ `divaparadises-world-save.json` (localStorage world save) — ยกเลิก ใช้ server persistence แทน

---

# 21. World User Interface

Route:

```text
/world
```

---

Header:

```text
Coins

Gems

Level

Energy
```

---

Quick Actions:

```text
Save

Daily Reward

Statistics

Settings
```

---

Settings Menu:

```text
Save Game
Load Save
Export Save
Import Save
Restore Backup
Reset World
```

---

# 22. Buy Plot Flow

```text
Open Map

↓

Select Plot

↓

Open Plot Dialog

↓

Validate Ownership

↓

Check Coins

↓

Confirm Purchase

↓

Create Ownership

↓

Save Progress

↓

Refresh UI
```

---

# 23. Database Foundation

## Inventory

```text
item_definitions

inventory_items

inventory_events
```

---

## World

```text
world_zones

world_plots

player_properties

player_buildings
```

---

## Future World

```text
player_farm_plots

player_pets

world_objects
```

---

## Economy

```text
wallet_accounts

wallet_transactions

marketplace_orders

marketplace_trades
```

---

# 24. Roadmap

## Phase 3A

```text
Inventory Foundation
```

---

## Phase 3B

```text
Inventory UI
```

---

## Phase 3C

```text
Inventory Actions
(Use / Equip / Unequip)
```

---

## Phase 3D

```text
World Foundation
(zones · plots · properties · buildings · furniture placement)
```

> Housing & Decoration รวมเป็นส่วนหนึ่งของ Phase 3D World Foundation

---

## Phase 4

```text
Wallet Foundation
```

---

## Phase 5

```text
Marketplace & Trading
```

---

# 25. Canon Consistency Rules

## Rule 1

World Assets must not be stored as Inventory Categories.

---

## Rule 2

Wallet balances must not be stored as Inventory Items.

---

## Rule 3

Furniture must exist in Inventory before placement.

### Clarification (2026-12-04 · implementation note)

`furniture` is **not** an Inventory Category (see §13). "Exist in Inventory" means:

```text
1) The furniture ITEM DEFINITION must exist in item_definitions
2) The player must OWN it in inventory_items (quantity > 0)
3) Only then it may be placed as a World INSTANCE
```

```text
Furniture Item Definition  -> item_definitions   (Inventory domain)
Furniture Ownership        -> inventory_items    (Inventory domain)
Furniture Placement        -> player_buildings / world_objects  (World domain)
```

Rules:

```text
Furniture items must use one of the 9 official Inventory Categories (§13).
Furniture items must carry metadata.domain = "furniture".
A placed furniture INSTANCE is never stored inside inventory_items.
Removing a placed instance must return ownership to inventory (no duplication).
```

---

# 27. Official Status

```text
DIVAPARADISES

WORLD FOUNDATION V1.2

+

INVENTORY FOUNDATION V1.2
```

Status:

```text
OFFICIAL CANON
```

Ready For:

```text
Phase 3A Inventory Foundation

Phase 3B Inventory UI

Phase 3C Inventory Actions

Phase 3D World Foundation
```

---

# 28. Amendments & Version History (v1.2)

| Version | Date | Changes |
|---|---|---|
| 1.1 | 2026-12-03 | World + Inventory Foundation canon (original) |
| **1.2** | **2026-12-07** | **C1:** Phase numbering → 3C Inventory Actions, 3D World Foundation (Housing รวมเข้า 3D). **C2:** World save = Server-Authoritative; localStorage = UI cache only (§18–§20 เขียนใหม่) |

**Authority:** การตัดสิน C1/C2 อ้างอิง [`docs/CANON_DECISIONS.md`](CANON_DECISIONS.md) (D-C1, D-C2) — เอกสารนี้ **supersedes V1.1** อย่างเป็นทางการ

**ยังไม่ครอบคลุมใน v1.2 (ยังค้าง):** C3 Role hierarchy · C4 Creator criteria · C5 Role count · C6 Studio subdomain — จะตัดสินใน Canon ฉบับถัดไป

---

# Canon Authority

This document is the official source of truth for:

- Inventory Foundation
- World Foundation
- Housing Foundation
- Farming Foundation
- Save System Foundation
- Future Wallet Integration
- Future Marketplace Integration

Any implementation that conflicts with this Canon must be reviewed before approval.