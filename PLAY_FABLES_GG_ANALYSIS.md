# play.fables.gg Frontend Analysis & Implementation Plan

## Analysis Date: 2026-02-23

---

## 1. Login Page Analysis

### 1.1 Background Design

- **Type**: High-resolution fantasy landscape image
- **Style**: Sunset/sunrise over mountains/forests
- **Color Palette**: Deep blues, purples, warm oranges
- **Gradient Overlay**: Dark blue (top) → Warm orange (bottom)
- **Effect**: Gaussian blur for background focus

### 1.2 Card/Modal Design

- **Position**: Centered (horizontal + vertical)
- **Shape**: Rectangular, sharp edges (no border-radius)
- **Background**: Glassmorphism - `rgba(20,20,20,0.8)` + `backdrop-filter: blur()`
- **Shadow**: Soft elevated shadow `box-shadow: 0 10px 30px rgba(0,0,0,0.3)`
- **Border**: None (transparency + shadow for definition)

### 1.3 Typography

- **Fonts Detected** (from console):
  - `Lusitana` - Serif, weight 700 (headings)
  - `Roboto Slab` - Serif, weight 400/500 (body text)
- **Headlines**:
  - "Welcome back!" - Bold, 24-28px, color: `#f0f0f0`
- **Subtext**:
  - "Sign in to start your adventure" - Regular, 14-16px, color: `#b0b0b0`

### 1.4 Button Styles

- **Google Auth Button**:
  - Background: White `#ffffff`
  - Text: Black, font-weight: 500
  - Icon: Google logo (left-aligned)
  - Hover: Background darkens to `#f0f0f0`

- **Email Button**:
  - Background: Transparent
  - Border: `1px solid #fff`
  - Text: White
  - Hover: `background: rgba(255,255,255,0.1)`

### 1.5 Form Elements

- **Email Input**:
  - Background: Transparent
  - Border: `1px solid #444`
  - Focus: `border-color: #fff`
  - Placeholder: Light gray `#b0b0b0`

### 1.6 Color Palette

| Token        | Light Mode | Dark Mode            |
| ------------ | ---------- | -------------------- |
| Background   | -          | Fantasy landscape    |
| Card         | -          | `rgba(20,20,20,0.8)` |
| Primary      | Orange     | Orange `#FF9500`     |
| Text Primary | `#f0f0f0`  | `#fafafa`            |
| Text Muted   | `#b0b0b0`  | `#a1a1aa`            |
| Border       | `#444`     | `#27272a`            |

---

## 2. App Routes Structure

Based on RE analysis and page structure:

```
play.fables.gg/
├── /login                    # Auth page (login + register combined)
├── /                         # Dashboard (campaigns list)
├── /campaign/[id]            # Campaign play interface
├── /campaign/[id]/character  # Character selection/creation
├── /workshop                 # World building tools
├── /settings                 # User settings
└── /billing                  # Billing/subscription management
```

---

## 3. Key Components Needed

### 3.1 Auth Components

- `LoginPage` - Glassmorphism card with auth options
- `GoogleButton` - White Google auth button
- `EmailAuthForm` - Email input + magic link flow

### 3.2 Layout Components

- `AppNavbar` - Simplified navbar for app
- `AppSidebar` - Navigation sidebar
- `AppLayout` - Main layout wrapper

### 3.3 Dashboard Components

- `CampaignCard` - Campaign preview card
- `CampaignGrid` - Grid of campaigns
- `QuickActions` - Create new campaign, join, etc.

### 3.4 Play Interface Components

- `ChatInterface` - Main GM conversation UI
- `MessageBubble` - AI/User message bubbles
- `CharacterPanel` - Character stats/inventory
- `DiceRoller` - Dice rolling interface
- `CombatUI` - Turn-based combat overlay
- `BattleMap` - VTT grid display

### 3.5 Character Components

- `CharacterCreator` - Step-by-step character builder
- `CharacterSheet` - Full character display
- `StatBlock` - D&D 5e stats display

### 3.6 World Building Components

- `MapEditor` - Interactive map maker
- `LoreEditor` - Rich text lore editor
- `QuestBuilder` - Quest creation interface

---

## 4. Implementation Phases

### Phase 1: Auth & Layout (Priority: HIGH)

1. Create `/app/(app)/login/page.tsx`
2. Implement glassmorphism login card
3. Add Google auth button
4. Add email magic link flow
5. Create `AppLayout` component
6. Create `AppNavbar` component

### Phase 2: Dashboard (Priority: HIGH)

1. Create `/app/(app)/page.tsx` (dashboard)
2. Implement campaign grid
3. Add "Create Campaign" modal
4. Add "Join Campaign" flow

### Phase 3: Play Interface (Priority: HIGH)

1. Create `/app/(app)/campaign/[id]/page.tsx`
2. Implement chat interface
3. Add message components
4. Add input area with action buttons

### Phase 4: Character System (Priority: MEDIUM)

1. Character selection screen
2. Character creator wizard
3. Character sheet display
4. Inventory management

### Phase 5: World Building (Priority: MEDIUM)

1. Workshop layout
2. Map editor basics
3. Lore editor
4. Quest builder

### Phase 6: Combat System (Priority: LOW)

1. Combat overlay
2. Initiative tracker
3. Battle map
4. Spell/effect animations

---

## 5. Design System Tokens

### 5.1 Colors (extends marketing site)

```css
/* App-specific additions */
--card-glass: 0 0% 7% / 0.8; /* rgba(20,20,20,0.8) */
--chat-bubble-user: 217 91% 60%; /* Primary blue */
--chat-bubble-ai: 240 6% 10%; /* Surface elevated */
--success-combat: 160 84% 39%;
--warning-initiative: 38 92% 50%;
--danger-health: 0 72% 51%;
```

### 5.2 Typography

```css
/* Fonts */
--font-display: "Lusitana", serif; /* Headlines */
--font-body: "Roboto Slab", serif; /* Body text */
--font-ui: "Inter", sans-serif; /* UI elements */
```

### 5.3 Effects

```css
/* Glassmorphism */
.glass-card {
  background: rgba(20, 20, 20, 0.8);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

/* Input focus */
.input-glass {
  background: transparent;
  border: 1px solid #444;
  transition: border-color 0.2s;
}
.input-glass:focus {
  border-color: #fff;
  outline: none;
}
```

---

## 6. File Structure Plan

```
app/
├── (app)/                    # Authenticated app routes
│   ├── layout.tsx           # App layout with navbar
│   ├── page.tsx             # Dashboard
│   ├── login/
│   │   └── page.tsx         # Login page
│   ├── campaign/
│   │   └── [id]/
│   │       ├── page.tsx     # Campaign play
│   │       └── character/
│   │           └── page.tsx # Character select
│   ├── workshop/
│   │   └── page.tsx         # World building
│   └── settings/
│       └── page.tsx         # User settings

components/
├── app/                      # App-specific components
│   ├── layout/
│   │   ├── app-navbar.tsx
│   │   ├── app-sidebar.tsx
│   │   └── app-layout.tsx
│   ├── auth/
│   │   ├── login-card.tsx
│   │   ├── google-button.tsx
│   │   └── email-auth-form.tsx
│   ├── dashboard/
│   │   ├── campaign-card.tsx
│   │   ├── campaign-grid.tsx
│   │   └── quick-actions.tsx
│   ├── play/
│   │   ├── chat-interface.tsx
│   │   ├── message-bubble.tsx
│   │   ├── input-area.tsx
│   │   └── dice-roller.tsx
│   └── character/
│       ├── character-creator.tsx
│       ├── character-sheet.tsx
│       └── stat-block.tsx
└── ui/                       # Shared UI (already exists)
```

---

## 7. Dependencies to Add

```json
{
  "dependencies": {
    "@supabase/auth-helpers-nextjs": "^5.x",
    "@supabase/supabase-js": "^2.x"
  }
}
```

---

## 8. Estimated Timeline

| Phase     | Description      | Time            |
| --------- | ---------------- | --------------- |
| 1         | Auth & Layout    | 3-4 hours       |
| 2         | Dashboard        | 2-3 hours       |
| 3         | Play Interface   | 4-5 hours       |
| 4         | Character System | 3-4 hours       |
| 5         | World Building   | 4-5 hours       |
| 6         | Combat System    | 5-6 hours       |
| **Total** |                  | **21-27 hours** |

---

## 9. Next Steps

1. **Start with Phase 1** - Create login page with glassmorphism design
2. **Use existing theme** - Extend current dark mode system
3. **Keep consistent** - Match marketing site's orange accent color
4. **Mobile-first** - Ensure responsive design from start
5. **Test auth flow** - Integrate with Supabase early

---

## 10. Key Design Decisions

1. **No rounded corners on login card** - Sharp, modern look
2. **Glassmorphism over solid cards** - Depth and atmosphere
3. **Serif fonts for fantasy feel** - Lusitana + Roboto Slab
4. **Orange accent maintained** - Brand consistency with marketing site
5. **Dark mode only** - App is always dark, no light mode
