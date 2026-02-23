# Character Select Page Analysis (/[campaignId]/lobby/character-select)

**URL**: https://play.fables.gg/[campaignId]/lobby/character-select
**Date**: 2026-02-23

---

## Page Header

### World Info

- **World Link**: Clickable world badge
  - World icon
  - World name: "Odrun Fell"
  - Route: `/worlds/[worldId]`

### Title Section

- **Title**: "Character Select" (h1)
- **Subtitle**: "Choose an existing character or create a new one"

---

## Tabs

1. **Characters** (selected) - World/template characters
2. **My Characters** - User's own characters

---

## Actions Bar

### Search & Filter

- **Search**: Textbox with placeholder "Search..."
- **Filter Button**: (icon button)
- **Sort Dropdown**: Combobox

### Primary Action

- **"+ Character"** button - Create new character

---

## Character Cards Grid

### Card Layout

Each character card displays:

```
┌─────────────────────────────────┐
│ [Portrait]                      │
│ ┌─────────────────────────────┐ │
│ │ STR 10 │ DEX 14 │ CON 12   │ │
│ │ INT 18 │ WIS 10 │ CHA 18   │ │
│ └─────────────────────────────┘ │
│ Character Name                  │
│ Race Class (Alignment)          │
│ LVL X │ HP XX │ AC XX          │
│ [Creator/Featured badge]        │
└─────────────────────────────────┘
```

### Character Examples Observed

| Name                 | Race/Class        | Alignment      | LVL | HP  | AC  | Creator   | Badge    |
| -------------------- | ----------------- | -------------- | --- | --- | --- | --------- | -------- |
| Cassian Virelle      | Human Wizard      | True Neutral   | 3   | 20  | 12  | Talha_Dmr | -        |
| Dallis Quin          | Halfling Rogue    | True Neutral   | 3   | 20  | 14  | Talha_Dmr | -        |
| Kaelen Drevic        | Human Fighter     | Lawful Good    | 3   | 30  | 18  | -         | Featured |
| Riven Thatchmere     | Human Ranger      | True Neutral   | 3   | 24  | 14  | -         | Featured |
| Sela Ruebright       | Half-Elf Bard     | True Neutral   | 3   | 20  | 12  | -         | Featured |
| Sylene Varnelle      | Tiefling Sorcerer | Neutral Good   | 3   | 20  | 13  | -         | Featured |
| Threx Karn           | Tiefling Monk     | True Neutral   | 3   | 24  | 15  | -         | Featured |
| Valessira Briarbrand | Elf Barbarian     | Neutral Good   | 3   | 30  | 15  | -         | Featured |
| Varnak Molthammer    | Half-Orc Paladin  | Lawful Neutral | 3   | 24  | 18  | -         | Featured |

### Stats Display

All cards show 6 core stats in a grid:

- **STR** (Strength)
- **DEX** (Dexterity)
- **CON** (Constitution)
- **INT** (Intelligence)
- **WIS** (Wisdom)
- **CHA** (Charisma)

### Badge Types

1. **Creator Name**: "Talha_Dmr" - Shows who created the character
2. **"Featured"**: Pre-made template characters

---

## Character Races Observed

- Human
- Halfling
- Half-Elf
- Tiefling
- Elf
- Half-Orc

---

## Character Classes Observed

- Wizard
- Rogue
- Fighter
- Ranger
- Bard
- Sorcerer
- Monk
- Barbarian
- Paladin

---

## Alignments Observed

- True Neutral
- Lawful Good
- Neutral Good
- Lawful Neutral

---

## Empty State

- "You've reached the end." - When no more characters

---

## Key Observations

1. **Two Sources**: Characters tab (world templates) vs My Characters (user's)
2. **Featured Characters**: Pre-made templates for quick start
3. **Full Stats Preview**: All 6 stats visible before selection
4. **D&D 5e Format**: Level, HP, AC displayed
5. **Search/Filter**: Find characters quickly
6. **World Context**: Shows which world the campaign is in

---

## Components Needed

1. `CharacterSelectHeader` - World badge + title
2. `CharacterTabs` - Characters / My Characters tabs
3. `CharacterSearchBar` - Search + filter + sort
4. `CharacterCard` - Portrait + stats + info
5. `StatsGrid` - 6-stat display grid
6. `CharacterBadge` - Creator/Featured badge
7. `CreateCharacterButton` - "+ Character" action
8. `CharacterGrid` - Grid layout for cards

---

## Routes

| Route                                         | Description         |
| --------------------------------------------- | ------------------- |
| `/[campaignId]/lobby/character-select`        | Character selection |
| `/[campaignId]/lobby/character-select?tab=my` | My Characters tab   |
| `/worlds/[worldId]`                           | World details page  |

---

## Flow

1. User creates/joins campaign
2. Redirected to character select
3. Choose from existing characters OR create new
4. Select character → Redirect to `/[campaignId]/play`
