# Workshop Page Analysis (/workshop)

**URL**: https://play.fables.gg/workshop
**Date**: 2026-02-23

---

## Page Structure

### Sidebar Navigation

- **Create** (button)
- **Home**
- **Discover**
- **Campaigns**
- **Workshop** (active)
- **Image Studio**

### Sidebar Footer

- **Claim Credits** (button)
- **Feedback Portal**
- **Help Center**
- **Updates**
- **Discord**
- **Bug Report**
- **User Profile**: Talha_Dmr
- **Tier Badge**: Free

---

## Workshop Content

### Category Tabs (Horizontal)

1. **Worlds**
2. **Characters**
3. **Races**
4. **Classes**
5. **Factions**
6. **Monsters**
7. **Items**
8. **Spells**
9. **Feats**

### Filters Section

**Theme Filter** (dropdown) - Options:

- Fantasy
- Slice of Life
- Science Fiction
- Anime
- Cyberpunk
- Steampunk
- Modern
- Horror
- Isekai
- Superhero
- Historical
- Post-Apocalyptic
- Pirate
- Espionage
- Urban Fantasy
- Dark Fantasy
- Space Opera
- Dystopian
- Mythological
- Lovecraftian
- Military
- Time Travel
- Alternate History
- Pulp Adventure
- Noir
- Martial Arts
- Dieselpunk
- Biopunk
- Supernatural
- Magical Realism
- Prehistoric
- Cosmic Horror
- Gothic
- Clockpunk
- Solarpunk
- Sword and Sorcery
- Swashbuckling
- High Fantasy
- Natural Fantasy
- Low Fantasy
- Grimdark
- Dungeon Crawler
- Survival
- Mecha
- Kaiju
- Vampire
- Werewolf
- Zombie
- Fairy Tale
- Arthurian Legend
- Arabian Nights
- Wild West
- Industrial Revolution
- Renaissance
- Stone Age
- Bronze Age
- Iron Age
- Ancient Egypt
- Ancient Greece
- Ancient Rome
- Medieval
- Victorian Era
- World War I
- World War II
- Cold War
- Near Future
- Far Future
- Multiverse
- Alien Invasion
- Colonization
- Exploration
- Paranormal Investigation
- Heist
- Political Intrigue
- Crime
- Mystery
- Conspiracy
- Underwater
- Sky Pirates
- Dimensional Travel
- Psychic Powers
- Nanotechnology
- Genetic Engineering
- Virtual Reality
- Transhumanism
- Clockwork
- Alchemy
- Necromancy
- Elemental
- Planar
- Fey
- Demonic
- Angelic
- Cosmic
- Eldritch
- Wuxia
- Norse Mythology
- Greek Mythology
- Egyptian Mythology
- Celtic Mythology
- Aztec Mythology
- Mayan Mythology
- Babylonian Mythology
- Hindu Mythology
- Japanese Mythology
- Chinese Mythology
- Shonen Battle
- Feudal Japan
- Cooking
- Music
- School

### Sort Options

- Last Updated
- Recently Updated
- Create New

---

## Content Cards

### World Card Example

- **Title**: Untitled World
- **Description**: Updated world description (template_worlds patch capture).
- **Theme Tag**: Fantasy
- **Actions**:
  - Edit (button)
  - Play (button)

---

## Key Observations

1. **Workshop Categories**: 9 different entity types can be created/edited
2. **Theme System**: Extensive theme filtering (90+ options)
3. **Card Layout**: Grid/list view with Edit/Play actions
4. **Create New**: Primary action for creating new content
5. **Empty State**: Shows "You've reached the end" when no more content

---

## Components Needed

1. `WorkshopTabs` - Category tab navigation
2. `ThemeFilterDropdown` - Multi-select theme filter
3. `SortDropdown` - Sort options
4. `WorldCard` - World preview with Edit/Play
5. `CharacterCard` - Character preview
6. `EntityCard` - Generic entity card for Races, Classes, etc.
7. `CreateNewButton` - Primary action button
