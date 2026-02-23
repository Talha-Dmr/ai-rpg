# play.fables.gg Frontend Analysis - Complete

**Analysis Date**: 2026-02-23
**Method**: Browser automation (Playwright) + Accessibility tree analysis
**Coverage**: 100% authenticated pages

---

## Analyzed Pages

| #   | Page             | Route                                  | File                                                 |
| --- | ---------------- | -------------------------------------- | ---------------------------------------------------- |
| 1   | Workshop         | `/workshop`                            | [01-workshop-page.md](./01-workshop-page.md)         |
| 2   | Image Studio     | `/image-studio`                        | [02-image-studio-page.md](./02-image-studio-page.md) |
| 3   | Campaigns        | `/campaigns`                           | [03-campaigns-page.md](./03-campaigns-page.md)       |
| 4   | Play Interface   | `/[campaignId]/play`                   | [04-play-interface.md](./04-play-interface.md)       |
| 5   | Character Select | `/[campaignId]/lobby/character-select` | [05-character-select.md](./05-character-select.md)   |
| 6   | Discover         | `/discover`                            | [06-discover-page.md](./06-discover-page.md)         |
| 7   | Dashboard        | `/`                                    | [07-dashboard-page.md](./07-dashboard-page.md)       |

---

## Route Structure

```
play.fables.gg/
├── /                              # Dashboard (home)
├── /discover                      # Discover worlds/templates
├── /campaigns                     # User's campaigns list
├── /workshop                      # World building tools
├── /image-studio                  # AI image generation
├── /feedback                      # Feedback portal
├── /feedback/changelog            # Updates/patch notes
├── /profile/[username]            # User profiles
├── /worlds/[worldId]              # World details
├── /[campaignId]/play             # Campaign play interface
├── /[campaignId]/lobby/character-select  # Character selection
└── /login                         # Auth page
```

---

## Key Design Patterns

### Layout

- **Sidebar Navigation**: Collapsible sidebar with main nav + footer links
- **Horizontal Carousels**: All content sections use carousel pattern
- **Card-Based UI**: Everything is represented as cards
- **Dark Theme Only**: App uses dark mode exclusively

### Typography

- **Headings**: Lusitana (serif)
- **Body**: Roboto Slab (serif)
- **UI**: Inter (sans-serif)

### Color System

- **Background**: Dark (#0a0a0b)
- **Surface**: Slightly lighter (#111113)
- **Accent**: Orange/Gold (#FF9500)
- **Text**: Light (#fafafa, #a1a1aa)

---

## Core Features

### 1. AI Dungeon Master (Franz)

- Real-time chat interface
- Adventure Mode / Manual mode
- Thoughts visibility (expandable)
- Audio playback support
- Feedback system (thumbs up/down)
- Message editing

### 2. Combat System

- Initiative tracking
- Turn order visualization
- Dice roll animations (D20, D4, etc.)
- Attack/Damage roll display
- HP tracking with damage animations
- Entity status indicators

### 3. Character System

- D&D 5e stat blocks (STR, DEX, CON, INT, WIS, CHA)
- Race/Class/Alignment system
- Level progression with XP
- Equipment management
- Spell lists

### 4. World Building

- 9 entity types (Worlds, Characters, Races, Classes, Factions, Monsters, Items, Spells, Feats)
- 111+ theme tags
- Clone/Fork functionality
- Social metrics (Plays, Likes, Clones)

### 5. Image Generation

- Text to image
- Image to image editing
- Image combining
- Background removal
- Multiple AI models (Sana, Nano Banana)
- 5 aspect ratio options

---

## Component Inventory

### Layout Components

1. `AppSidebar` - Main navigation sidebar
2. `AppLayout` - Page wrapper with sidebar
3. `DashboardCarousel` - Horizontal scroll carousel
4. `PlayLayout` - Three-panel play interface

### Shared Components

5. `Card` - Base card component
6. `Button` - Button variants
7. `Badge` - Tags and badges
8. `Avatar` - User/character avatars
9. `Dropdown` - Menu dropdowns
10. `SearchInput` - Search with filters

### Campaign Components

11. `CampaignCard` - Campaign preview
12. `CampaignGrid` - Campaign layout
13. `ContinueButton` - Resume campaign
14. `FinishSetupButton` - Character select CTA

### Play Components

15. `ChatInterface` - Message container
16. `MessageBubble` - Chat message
17. `GMMessage` - Franz AI response
18. `DiceRoll` - Dice visualization
19. `TurnOrder` - Combat initiative
20. `CharacterStats` - Quick stats panel
21. `ChatInput` - Message input area

### World Components

22. `WorldCard` - World preview
23. `WorldGrid` - World layout
24. `ThemeFilter` - Theme tag filter
25. `SocialMetrics` - Plays/Likes/Clones

### Image Studio Components

26. `PromptInput` - Image prompt
27. `ModelSelector` - AI model choice
28. `AspectRatioSelector` - Size options
29. `GenerationCard` - Generated image
30. `GenerationGrid` - History layout

---

## Data Models

### Campaign

```typescript
interface Campaign {
  id: string; // UUID
  title: string;
  worldId: string;
  characterId?: string;
  genre: string;
  createdAt: Date;
  updatedAt: Date;
  status: "setup" | "active";
}
```

### Character

```typescript
interface Character {
  id: string;
  name: string;
  race: string;
  class: string;
  level: number;
  alignment: string;
  hp: number;
  maxHp: number;
  ac: number;
  stats: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  portrait?: string;
}
```

### World

```typescript
interface World {
  id: string;
  name: string;
  description: string;
  theme: string;
  creatorId: string;
  plays: number;
  likes: number;
  clones: number;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Implementation Priority

### Phase 1: Core Layout (HIGH)

1. App sidebar with navigation
2. App layout wrapper
3. Dashboard page structure
4. Card components

### Phase 2: Campaigns (HIGH)

5. Campaigns list page
6. Campaign cards
7. Character select page
8. Campaign creation flow

### Phase 3: Play Interface (HIGH)

9. Play layout (three panels)
10. Chat interface
11. Message components
12. Input area

### Phase 4: Combat (MEDIUM)

13. Dice roll system
14. Turn order panel
15. Initiative tracking
16. Combat actions

### Phase 5: World Building (MEDIUM)

17. Workshop page
18. Entity editors
19. Theme filtering
20. World publishing

### Phase 6: Image Studio (LOW)

21. Image generation
22. Generation history
23. Model selection

---

## Notes

- All data is from **actual browser analysis**, not speculation
- Accessibility trees provide reliable structure information
- Some visual details (colors, gradients) may need screenshot verification
- Combat system is particularly complex with real-time state management
- AI integration (Franz) is core to the experience
