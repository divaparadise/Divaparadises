# 📦 DIVAPARADISES.COM
# PHASE_3C_ACTIONS_PLAN.md

**Status:** Planning  
**Phase:** 3C  
**Prerequisite:** ✅ Phase 3A Inventory Foundation Complete  
**Prerequisite:** ✅ Phase 3B Inventory UI Complete  
**Scope:** Inventory Actions (Use / Equip / Unequip)  
**Database Changes:** TBD (Review First)  
**Deployment Status:** Not Started

---

# Table of Contents

- 1. Objective
- 2. Current State
- 3. Scope
- 4. Out of Scope
- 5. Inventory Action Architecture
- 6. Action Types
- 7. Item State Model
- 8. Equip System Design
- 9. Use Item System Design
- 10. Inventory Action Ledger
- 11. API Design
- 12. User Interface Changes
- 13. Security Requirements
- 14. Database Review
- 15. Wallet Compatibility
- 16. Marketplace Compatibility
- 17. Testing Strategy
- 18. Acceptance Criteria
- 19. Risks
- 20. Deliverables
- 21. Phase 3C Roadmap
- 22. Future Integration
- 23. Final Success Criteria

---

# 1. Objective

Phase 3C introduces inventory actions.

Current status:

```text
Inventory can be viewed.

Inventory cannot be used.

Inventory cannot be equipped.

Inventory cannot be unequipped.
```

Goal:

```text
View
↓

Use

Equip

Unequip

Manage
```

without changing Inventory Foundation architecture.

---

# 2. Current State

Available:

```text
✅ item_definitions

✅ inventory_items

✅ inventory_events

✅ Inventory UI

✅ Search

✅ Filters

✅ Sorting

✅ Detail Modal

✅ RLS

✅ Ledger
```

Not available:

```text
❌ Use Item

❌ Equip Item

❌ Unequip Item

❌ Equipment Slots

❌ Active Effects
```

---

# 3. Scope

Phase 3C includes:

```text
Use Item

Equip Item

Unequip Item

Equipment Slots

Action History

Inventory Mutations
```

---

# 4. Out of Scope

Not included:

```text
World System

Housing

Plots

Wallet

Marketplace

Trading

Pets

Farming

Guilds

Multiplayer
```

---

# 5. Inventory Action Architecture

```text
Inventory UI

↓

Action Request

↓

RPC

↓

Validation

↓

Inventory Update

↓

Ledger Event

↓

Refresh UI
```

---

# 6. Action Types

## USE

Consumes an item.

Example:

```text
Energy Potion

EXP Potion
```

---

## EQUIP

Places an item into an equipment slot.

Example:

```text
Founder Badge

Verified Badge

Avatar Frame
```

---

## UNEQUIP

Removes equipment from a slot.

---

## VIEW

Read-only.

Already implemented.

---

# 7. Item State Model

Current:

```text
Owned
```

Phase 3C:

```text
Owned
↓

Equipped
↓

Unequipped
```

---

## Status

```text
active
equipped
consumed
archived
```

---

# 8. Equip System Design

## Equipment Slots

V1

```text
badge

title

avatar
```

---

### Badge Slot

```text
1 item only
```

Example:

```text
OWNER_BADGE
```

---

### Title Slot

```text
1 item only
```

Example:

```text
Founder
```

---

### Avatar Slot

```text
1 item only
```

Example:

```text
Avatar Frame
```

---

## Equip Flow

```text
Select Item

↓

Equip

↓

Validation

↓

Auto Unequip Existing

↓

Save New State

↓

Refresh UI
```

---

# 9. Use Item System Design

Use Item applies to:

```text
Consumables
```

Examples:

```text
EXP Potion

Energy Potion
```

---

## Use Flow

```text
Open Item

↓

Use

↓

Confirm

↓

RPC

↓

Quantity -1

↓

Ledger Event

↓

Refresh Inventory
```

---

## Validation

Reject if:

```text
quantity = 0

usable = false

item inactive
```

---

# 10. Inventory Action Ledger

Every action must be recorded.

---

## Use Item

```json
{
  "event": "use_item",
  "source": "user",
  "reason": "manual_use"
}
```

---

## Equip Item

```json
{
  "event": "equip_item",
  "source": "user"
}
```

---

## Unequip Item

```json
{
  "event": "unequip_item",
  "source": "user"
}
```

---

## Canon Rule

```text
No inventory mutation
without ledger.
```

---

# 11. API Design

## getInventory()

Read inventory.

Already exists.

---

## getInventoryItem()

Read item details.

Already exists.

---

## useInventoryItem()

New.

---

## equipInventoryItem()

New.

---

## unequipInventoryItem()

New.

---

# 12. User Interface Changes

## Item Detail Modal

Current:

```text
View Only
```

---

Future:

```text
Use

Equip

Unequip
```

---

## Action Buttons

### Consumable

```text
Use
```

---

### Badge

```text
Equip
```

---

### Equipped Item

```text
Unequip
```

---

# 13. Security Requirements

Rules:

```text
User may only mutate own inventory.

RLS remains enabled.

No client-side trust.

All mutations via RPC.
```

---

## Forbidden

```text
Direct Update

Direct Delete

Direct Insert
```

---

# 14. Database Review

Review required before implementation.

---

## Candidate Table

```text
inventory_equipment
```

Possible structure:

```sql
user_id

slot

item_code

equipped_at
```

---

## Alternative

Store equipment state inside:

```text
inventory_items
```

---

### Recommendation

Analyze first.

Do not implement immediately.

---

# 15. Wallet Compatibility

Phase 3C must not break:

```text
Wallet Foundation
```

Future:

```text
EXP Potion Purchase

Item Purchase

Consumable Purchase
```

---

# 16. Marketplace Compatibility

Phase 3C must not break:

```text
Marketplace

Trading

Auction
```

Future ownership verification:

```text
Inventory

↓

Marketplace

↓

Transfer
```

---

# 17. Testing Strategy

## Unit Tests

Use

Equip

Unequip

Validation

---

## Integration Tests

RPC

Ledger

Inventory Refresh

---

## Regression Tests

```text
Inventory UI

Dashboard

Profile

Notes
```

must continue working.

---

# 18. Acceptance Criteria

## Inventory Actions

```text
✅ Use Item

✅ Equip Item

✅ Unequip Item
```

---

## Security

```text
✅ RLS intact

✅ ACL intact

✅ No cross-user access
```

---

## Ledger

```text
✅ Every mutation logged

✅ No orphan actions
```

---

## UI

```text
✅ Button state correct

✅ Loading state

✅ Error state

✅ Success state
```

---

# 19. Risks

## R1

Equipment architecture chosen incorrectly.

Mitigation:

```text
Analyze before implementation.
```

---

## R2

Ledger duplication.

Mitigation:

```text
Verify reconciliation.
```

---

## R3

Future marketplace conflict.

Mitigation:

```text
Enforce ownership checks.
```

---

# 20. Deliverables

Expected artifacts:

```text
Inventory Actions Plan

Equipment Design

RPC Design

Security Review

Migration Draft

Testing Plan
```

---

# 21. Phase 3C Roadmap

## 3C.1

Analysis

Equipment Architecture

---

## 3C.2

RPC Design

Use

Equip

Unequip

---

## 3C.3

Database Migration

Review Only

---

## 3C.4

Implementation

---

## 3C.5

QA

Regression

Security Validation

---

# 22. Future Integration

Phase 3D

```text
World Foundation
```

Will integrate:

```text
Furniture

Plots

Buildings

Housing
```

---

Phase 4

```text
Wallet Foundation
```

---

Phase 5

```text
Marketplace
```

---

# 23. Final Success Criteria

Phase 3C is considered complete when:

```text
✅ Users can use consumables

✅ Users can equip badges

✅ Users can equip titles

✅ Users can equip avatars

✅ Users can unequip items

✅ Inventory UI reflects state changes

✅ Ledger records all actions

✅ RLS remains intact

✅ No regression

✅ Canon remains compliant
```

---

# Official Status

```text
DIVAPARADISES

PHASE 3C

INVENTORY ACTIONS PLAN
```

**Status:** APPROVED FOR ANALYSIS

**Next Step:** Phase 3C.1 Architecture Review

**Do Not Implement Before Review**