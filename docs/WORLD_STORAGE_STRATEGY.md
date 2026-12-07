# 🌍 DIVAPARADISES.COM
# WORLD_STORAGE_STRATEGY.md

**Status:** Official Architecture Strategy  
**Version:** 1.0  
**Related Canon:** WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md  
**Related Phase:** 3D World Foundation  
**Priority:** Critical  
**Purpose:** Define how World Data is stored, validated, synchronized, and secured.

---

# Table of Contents

- 1. Background
- 2. Problem Statement
- 3. Current State
- 4. Risks of LocalStorage World
- 5. Strategy Options
- 6. Recommended Architecture
- 7. World Domain Principles
- 8. Ownership Validation Rules
- 9. Server Authority Model
- 10. Data Classification
- 11. Hybrid Storage Design
- 12. World Object Lifecycle
- 13. Furniture Ownership Flow
- 14. Farming Ownership Flow
- 15. Pet Ownership Flow
- 16. World Placement Validation
- 17. Save & Sync Strategy
- 18. Offline Mode
- 19. Export / Import Strategy
- 20. Database Foundation
- 21. Security Model
- 22. RLS Strategy
- 23. API Strategy
- 24. Migration Roadmap
- 25. Future Compatibility
- 26. Decisions
- 27. Final Recommendation

---

# 1. Background

Phase 3A introduced:

```text
Inventory Foundation
```

Phase 3B introduced:

```text
Inventory UI
```

The platform now has:

```text
Inventory Data

Ownership Records

Ledger History
```

stored securely on the server.

---

# 2. Problem Statement

Current World Canon allows:

```text
localStorage

↓

diva-world
```

for saving world progress.

---

Inventory is stored in:

```text
Supabase
```

---

This creates a conflict.

Example:

```text
Inventory Item

→ Server

World Placement

→ LocalStorage
```

Ownership cannot be guaranteed.

---

# 3. Current State

Inventory:

```text
Server Authoritative
```

Tables:

```text
item_definitions

inventory_items

inventory_events
```

---

World:

```text
Client Authoritative
```

Storage:

```text
localStorage
```

---

# 4. Risks of LocalStorage World

## R1

Client Data Editing

Example:

```json
{
  "castle": 999,
  "gold": 999999
}
```

---

## R2

Place Objects Not Owned

Example:

```text
Player owns 0 castles

↓

Edit localStorage

↓

Place castle
```

---

## R3

Marketplace Exploits

Future risk.

---

## R4

World Duplication

Furniture duplication

Pet duplication

Building duplication

---

# 5. Strategy Options

## OPTION A

Full LocalStorage

```text
Client Only
```

### Advantages

Simple

Fast

Cheap

### Disadvantages

No Security

No Ownership Validation

No Trading Safety

### Decision

❌ Rejected

---

## OPTION B

Full Server World

```text
Database Everything
```

### Advantages

Secure

Auditable

Scalable

### Disadvantages

Higher complexity

More queries

Higher costs

### Decision

⚠ Possible

---

## OPTION C

Hybrid Model

```text
Server = Authority

Client = Cache
```

### Advantages

Secure

Fast

Offline Ready

Future Compatible

### Decision

✅ Recommended

---

# 6. Recommended Architecture

```text
Inventory

Server Authority

↓

World Validation

Server Authority

↓

UI Cache

localStorage
```

---

Principle:

```text
Never trust localStorage.

Always trust database.
```

---

# 7. World Domain Principles

## Principle 1

Inventory owns items.

---

## Principle 2

World places instances.

---

## Principle 3

Inventory items and world objects are different things.

Example:

```text
Item Definition

WOODEN_BED
```

vs

```text
Placed Instance

bed_8f4ab2
```

---

# 8. Ownership Validation Rules

Before placement:

```text
Check Inventory
```

---

If:

```text
quantity > 0
```

Allow placement.

---

Otherwise:

```text
Reject Placement
```

---

# 9. Server Authority Model

The server decides:

```text
Can Place?

Can Store?

Can Move?

Can Destroy?
```

---

Client requests.

Server validates.

Server saves.

---

# 10. Data Classification

## Server Data

```text
Inventory

World Objects

Plots

Houses

Buildings

Farms

Pets
```

---

## Client Cache

```text
Filters

UI Layout

Camera Position

Zoom Level

Last Selected Zone
```

---

# 11. Hybrid Storage Design

## Supabase

Persistent

Authoritative

---

## LocalStorage

Cache

Temporary

Recoverable

---

Example:

```text
world-view-cache
```

Not:

```text
player-assets
```

---

# 12. World Object Lifecycle

```text
Inventory Item

↓

Validate Ownership

↓

Place

↓

Create World Object

↓

Store

↓

Return To Inventory
```

---

# 13. Furniture Ownership Flow

```text
Inventory

↓

WOODEN_BED

↓

Place

↓

World Object

↓

Remove

↓

Inventory
```

---

Rule:

```text
No Duplication
```

---

# 14. Farming Ownership Flow

Seeds:

```text
Consumable
```

Metadata:

```json
{
  "domain": "farming"
}
```

---

Crops:

```text
Collectible
```

Metadata:

```json
{
  "domain": "farming",
  "crop": true
}
```

---

# 15. Pet Ownership Flow

Pet Egg:

```text
Consumable
```

Metadata:

```json
{
  "domain": "pet"
}
```

---

Pet Instance:

```text
player_pets
```

---

# 16. World Placement Validation

Server checks:

```text
Ownership

Zone

Plot

Capacity

Requirements
```

---

Then:

```text
Create Instance
```

---

# 17. Save & Sync Strategy

Every world action:

```text
Place

Move

Store

Harvest

Upgrade
```

Triggers:

```text
Server Save
```

---

Client receives:

```text
Updated State
```

---

# 18. Offline Mode

Not supported in Phase 3D.

Reason:

```text
Ownership Validation Required
```

---

Future:

```text
Read-Only Offline View
```

possibly supported.

---

# 19. Export / Import Strategy

Allowed:

```text
UI Preferences

Camera Settings

Layout Settings
```

---

Not Allowed:

```text
World Assets

Inventory Assets

Currency
```

---

Reason:

```text
Server Authority
```

---

# 20. Database Foundation

## World Zones

```text
world_zones
```

---

## World Plots

```text
world_plots
```

---

## Player Properties

```text
player_properties
```

---

## World Objects

```text
world_objects
```

---

## Player Buildings

```text
player_buildings
```

---

## Player Farms

```text
player_farm_plots
```

---

## Player Pets

```text
player_pets
```

---

# 21. Security Model

Rules:

```text
Never Trust Client

Validate Ownership

Log Mutations

Server Authoritative
```

---

# 22. RLS Strategy

Every world table:

```text
RLS ON
```

---

Owner can:

```text
SELECT

UPDATE
```

own records.

---

Cannot access other users.

---

# 23. API Strategy

Examples:

```text
placeWorldObject()

removeWorldObject()

moveWorldObject()

upgradeBuilding()
```

---

All actions:

```text
RPC

Validation

Ledger
```

---

# 24. Migration Roadmap

## Phase 3D

```text
World Foundation
```

Create:

```text
world_plots

player_properties

world_objects
```

---

## Phase 4

```text
Wallet Foundation
```

---

## Phase 5

```text
Marketplace
```

---

# 25. Future Compatibility

Compatible With:

```text
Housing

Decoration

Pets

Farming

Wallet

Marketplace

Trading

Crafting
```

---

# 26. Decisions

Approved:

✅ Hybrid Storage

✅ Server Authority

✅ Ownership Validation

✅ World Object Instances

✅ Inventory → World Conversion

✅ No World Asset Export

✅ No Currency Export

---

Rejected:

❌ Full LocalStorage World

❌ Client Authority

❌ Unvalidated Placement

❌ Asset Import

---

# 27. Final Recommendation

DIVAPARADISES World Foundation must use:

```text
Hybrid Storage Model
```

with:

```text
Supabase

↓

Authoritative Data
```

and

```text
localStorage

↓

UI Cache Only
```

---

# Official Status

```text
WORLD STORAGE STRATEGY

Version 1.0
```

Status:

```text
APPROVED FOR PHASE 3D PLANNING
```

---

## Canon Override

If any future document conflicts with this strategy:

```text
WORLD_STORAGE_STRATEGY.md

takes precedence
```

for all decisions regarding:

- World Storage
- Placement Validation
- Ownership Validation
- World Synchronization
- World Security