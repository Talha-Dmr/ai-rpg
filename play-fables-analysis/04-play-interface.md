# Campaign Play Interface Analysis (/[campaignId]/play)

**URL**: https://play.fables.gg/[campaignId]/play
**Date**: 2026-02-23

---

## Page Layout

### Top Header

- **Logo**: Friends & Fables Wordmark
- **Control Buttons**:
  - Hide panels
  - Show background image
- **Character Quick Info**: "Cassian Virelle. HP: 20/20. Status: alive"

---

## Left Sidebar (Tab Navigation)

### Tabs

1. **Play** - Main chat interface
2. **Character Sheet** - Full character details
3. **Party** - Party members
4. **Quest Book** - Quest tracking
5. **World** - World information
6. **Memories** - Saved memories/notes
7. **Settings** - Campaign settings

### Actions

- **Expand Sidebar** button

---

## Main Chat Area

### Message Types

#### 1. User Messages

- Avatar + character name
- Message text
- Play audio button
- Message dropdown menu

#### 2. GM (Franz) Messages

- **Avatar**: Franz (AI DM)
- **Name Badge**: "Franz"
- **Mode Badge**: "Adventure Mode" (clickable)
- **Thoughts Button**: Expandable GM thoughts
- **Content**: Narrative text + dialogue
- **Metrics**:
  - "4 Topics Researched"
  - "4 Blocks Created"
- **Tip Messages**: Warnings about NPC/location accuracy
- **Actions**:
  - Thumbs up (positive feedback)
  - Thumbs down (negative feedback)
  - Edit message

#### 3. System Messages

- Initiative rolls
- Dice roll results
- Combat state changes

#### 4. Combat Messages

- Attack rolls with dice visualization
- Damage rolls
- Damage taken notifications

---

## Dice Roll Visualization

### Attack Roll Display

```
[Character Avatar]
├── Attack Type: "Melee Attack"
├── Bonuses: "-1 Strength. +2 Proficiency"
├── Target AC: "15"
├── Dice Display:
│   └── D20: "20"
├── Calculation: "20 + 1 = 21"
└── Result: "CRITICAL SUCCESS!"
```

### Damage Roll Display

```
[Character Avatar]
├── Damage Type: "Damage"
├── Bonuses: "+4 Dexterity"
├── Dice Display:
│   ├── D4: "1"
│   └── D4: "1"
├── Calculation: "2 + 4 = 6"
└── Result: "6 Damage"
```

### Initiative Roll Display

```
Initiative Rolled
├── 1. Dallis Quin: D20(19) + 4 = 23
├── 2. Skelk Murn: D20(9) + 0 = 9
└── 3. Cassian Virelle: D20(1) + 2 = 3
```

---

## Right Panel (Combat & Character)

### Turn Order Section

- **Header**: "Turn Order" (collapsible)
- **Entities**: Ordered by initiative
  - Entity name
  - Status (Unscathed, Minor Injuries, etc.)
  - Expand/collapse indicator
- **Edit Encounter** button

### Encounter Notes Section

- **Header**: "Encounter Notes" (collapsible)
- Notes content

### Character Quick Stats

```
┌─────────────────────────────────┐
│ [Portrait] Cassian Virelle      │
│            Level 3 Human Wizard │
│            True Neutral         │
├─────────────────────────────────┤
│ [HP Icon] HP: 20/20             │
│ [XP Icon] XP: 900               │
│          1,799 XP until level 4 │
├─────────────────────────────────┤
│ [Stats Section]                 │
│ ┌────┐ ┌─────────┐ ┌──────────┐ │
│ │AC  │ │Speed    │ │PB        │ │
│ │12  │ │30ft     │ │+2        │ │
│ └────┘ └─────────┘ └──────────┘ │
│ STR  DEX  CON  INT  WIS  CHA   │
│ 10   14   12   18   10   18    │
│ +0   +2   +1   +4   +0   +4    │
├─────────────────────────────────┤
│ [Equipment] [Spells]            │
└─────────────────────────────────┘
```

---

## Input Area

### Main Input

- **Placeholder**: "Cassian Virelle says or does..."
- **Actions Row**:
  - Get Suggested Actions (button)
  - Roll dice (button)
  - [Unknown button]
  - Generate scene image (button)

### Mode Selector

- **GM Continue Mode**: Dropdown
  - Options: "Manual" (observed)
  - Space to open, arrow keys to navigate

### Audio Input

- **Record Audio** button

### Combat-Specific Actions

- **Show Input** button
- **Run [Character]'s Turn** button (with D20 avatar)

---

## Message Actions

### GM Message Actions

- Thumbs up (positive feedback)
- Thumbs down (negative feedback)
- Edit message

### Message with Rewrites

- Thumbs up (positive feedback)
- Thumbs down (negative feedback)
- Rewrite message
- Edit message

---

## Damage Display

### Damage Taken Notification

```
┌─────────────────────────────────────┐
│ [Skelk Murn Avatar]                 │
│ ⚔ Skelk Murn took 6 damage          │
│ Piercing damage from Twin Stinger   │
├─────────────────────────────────────┤
│ 44 HP  -6 HP  50 HP                 │
│ [Expand button]                     │
└─────────────────────────────────────┘
```

---

## Map Controls (Right Panel Header)

- Zoom In
- Zoom Out
- Zoom to Entities
- Zoom to Full Map
- Ruler

---

## Footer

- "Friends & Fables is in early access beta. Please report any bugs you may find."

---

## Key Observations

1. **Three-Panel Layout**: Left sidebar (tabs), Main chat, Right panel (combat/stats)
2. **Real-time Combat**: Initiative tracking, turn order, damage visualization
3. **Dice System**: Visual dice rolls with animations
4. **AI Integration**: Franz (GM) with thought process visibility
5. **Audio Support**: Play audio, record audio
6. **Feedback System**: Thumbs up/down for AI responses
7. **Edit Capabilities**: Edit messages, rewrite AI responses
8. **Mode System**: Manual mode, possibly auto-continue modes

---

## Components Needed

### Layout

1. `PlayLayout` - Three-panel layout
2. `PlayHeader` - Top navigation
3. `PlaySidebar` - Left tab navigation
4. `PlayRightPanel` - Combat/stats panel

### Chat

5. `ChatInterface` - Main message container
6. `MessageBubble` - Individual message
7. `UserMessage` - Player message
8. `GMMessage` - AI DM message
9. `SystemMessage` - System notifications
10. `MessageDropdown` - Message actions menu

### Combat

11. `InitiativeRoll` - Initiative visualization
12. `AttackRoll` - Attack roll display
13. `DamageRoll` - Damage roll display
14. `TurnOrder` - Combat turn tracking
15. `EntityStatus` - Character condition
16. `DamageNotification` - Damage taken popup
17. `CombatMap` - Battle map display

### Input

18. `ChatInput` - Main text input
19. `ActionButtons` - Quick actions row
20. `ModeSelector` - GM mode dropdown
21. `AudioRecorder` - Voice input

### Character

22. `CharacterQuickStats` - HP/XP/Stats display
23. `StatBlock` - D&D stats grid
24. `EquipmentPanel` - Inventory
25. `SpellsPanel` - Spell list

---

## Routes

| Route                              | Description         |
| ---------------------------------- | ------------------- |
| `/[campaignId]/play`               | Main play interface |
| `/[campaignId]/play?tab=character` | Character sheet     |
| `/[campaignId]/play?tab=party`     | Party view          |
| `/[campaignId]/play?tab=quests`    | Quest book          |
| `/[campaignId]/play?tab=world`     | World info          |
| `/[campaignId]/play?tab=memories`  | Memories            |
| `/[campaignId]/play?tab=settings`  | Settings            |
