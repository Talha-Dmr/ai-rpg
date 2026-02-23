# Discover Page Analysis (/discover)

**URL**: https://play.fables.gg/discover
**Title**: Discover Worlds - Friends & Fables
**Date**: 2026-02-23

---

## Page Header

- **Title**: "Discover"
- **Sidebar**: Standard app sidebar

---

## Category Tabs

1. **Worlds** (default)
2. **One Shots**
3. **Characters**
4. **Races**
5. **Classes**
6. **Factions**
7. **Monsters**
8. **Items**
9. **Spells**

---

## Filters Section

### Theme Filter

- **Label**: "Theme"
- **Count**: 111 themes available
- **Format**: Multi-select or tags

### Theme Options (111 total)

| Category        | Themes                                                                                                                                                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fantasy**     | Fantasy, Dark Fantasy, High Fantasy, Low Fantasy, Natural Fantasy, Sword and Sorcery, Grimdark                                                                                                       |
| **Sci-Fi**      | Science Fiction, Cyberpunk, Steampunk, Dieselpunk, Biopunk, Clockpunk, Solarpunk                                                                                                                     |
| **Modern**      | Modern, Urban Fantasy, Noir                                                                                                                                                                          |
| **Horror**      | Horror, Lovecraftian, Cosmic Horror, Gothic                                                                                                                                                          |
| **Anime/Manga** | Anime, Isekai, Shonen Battle                                                                                                                                                                         |
| **Historical**  | Historical, Medieval, Renaissance, Victorian Era, Wild West, Stone Age, Bronze Age, Iron Age, Ancient Egypt, Ancient Greece, Ancient Rome                                                            |
| **War**         | Military, World War I, World War II, Cold War                                                                                                                                                        |
| **Future**      | Near Future, Far Future, Post-Apocalyptic, Dystopian                                                                                                                                                 |
| **Adventure**   | Pirate, Sky Pirates, Swashbuckling, Pulp Adventure, Dungeon Crawler, Exploration                                                                                                                     |
| **Mystery**     | Mystery, Conspiracy, Crime, Heist, Espionage, Paranormal Investigation                                                                                                                               |
| **Magic**       | Supernatural, Magical Realism, Alchemy, Necromancy, Elemental, Planar                                                                                                                                |
| **Creatures**   | Vampire, Werewolf, Zombie, Kaiju, Mecha                                                                                                                                                              |
| **Mythology**   | Mythological, Norse Mythology, Greek Mythology, Egyptian Mythology, Celtic Mythology, Aztec Mythology, Mayan Mythology, Babylonian Mythology, Hindu Mythology, Japanese Mythology, Chinese Mythology |
| **Dimensions**  | Multiverse, Dimensional Travel, Time Travel, Alternate History                                                                                                                                       |
| **Powers**      | Superhero, Psychic Powers, Virtual Reality, Transhumanism                                                                                                                                            |
| **Beings**      | Fey, Demonic, Angelic, Cosmic, Eldritch                                                                                                                                                              |
| **Cultural**    | Wuxia, Feudal Japan, Arabian Nights, Arthurian Legend, Fairy Tale                                                                                                                                    |
| **Lifestyle**   | Slice of Life, Cooking, Music, School                                                                                                                                                                |

---

## Sort Options

1. **Last Updated**
2. **Popularity**
3. **Most Plays**

---

## World Cards

### Card Structure

```
┌─────────────────────────────────────────┐
│ [Creator Avatar] Creator Name           │
│ Timestamp • Theme Tag                   │
├─────────────────────────────────────────┤
│ World Name                              │
│                                         │
│ World Description                       │
│ (Multi-line description text)           │
│                                         │
├─────────────────────────────────────────┤
│ [Plays] [Likes] [Clones]   [Share]      │
└─────────────────────────────────────────┘
```

### World Examples Observed

| World                | Creator          | Theme            | Plays  | Likes | Clones |
| -------------------- | ---------------- | ---------------- | ------ | ----- | ------ |
| Faladrim             | FriendsAndFables | Fantasy          | 106.7k | 435   | 2.6k   |
| Odrun Fell           | FriendsAndFables | Fantasy          | 50.3k  | 216   | 472    |
| ⚔ Aᴅᴠᴇɴᴛᴜʀᴇ ⚔        | Pollution        | Fantasy          | 28.1k  | 774   | 2.2k   |
| New Vance City       | Pollution        | Post-Apocalyptic | 16.8k  | 274   | 493    |
| Ashen Lands          | Manna            | Dark Fantasy     | 16.3k  | 278   | 591    |
| Kingdom of Dirkshire | DeckOfDMThings   | Steampunk        | 13.4k  | 120   | 429    |
| An Isekai Story      | Pollution        | Isekai           | 9.6k   | 324   | 690    |
| Skybride             | Koinonia         | Fantasy          | 9.1k   | 302   | 456    |
| Fifthran             | greensmonkey     | High Fantasy     | 7.1k   | 56    | 452    |
| Sword Coast          | Xerrok           | Fantasy          | 5.3k   | 149   | 376    |
| Aethertide           | Alexein          | Pirate           | 4.6k   | 158   | 64     |
| Dungeon Break        | Pollution        | Near Future      | 4.5k   | 169   | 100    |

---

## World Card Actions

- **Play Count**: Number of plays (e.g., "106.7k")
- **Like Count**: Number of likes (e.g., "435")
- **Clone Count**: Number of clones/forks (e.g., "2.6k")
- **Share**: Share world button

---

## Load More

- **"Load More"** button at bottom for pagination

---

## Key Observations

1. **Official Worlds**: "FriendsAndFables" account creates official worlds
2. **Community Content**: Users can publish their worlds
3. **Rich Descriptions**: Worlds have detailed lore descriptions
4. **Social Metrics**: Plays, likes, clones tracked
5. **Theme System**: 111 theme tags for categorization
6. **Multiple Categories**: Not just worlds - also One Shots, Characters, etc.
7. **Pagination**: Load more pattern

---

## Components Needed

1. `DiscoverHeader` - Page title
2. `DiscoverTabs` - Category tabs
3. `ThemeFilter` - Multi-select theme filter with 111 options
4. `SortDropdown` - Sort options
5. `WorldCard` - World preview card
6. `WorldStats` - Plays/likes/clones display
7. `ShareButton` - Share functionality
8. `LoadMoreButton` - Pagination
9. `CreatorBadge` - Creator avatar + name

---

## Routes

| Route                      | Description               |
| -------------------------- | ------------------------- |
| `/discover`                | Discover worlds (default) |
| `/discover?tab=oneshots`   | One Shots                 |
| `/discover?tab=characters` | Characters                |
| `/discover?tab=races`      | Races                     |
| `/discover?tab=classes`    | Classes                   |
| `/discover?tab=factions`   | Factions                  |
| `/discover?tab=monsters`   | Monsters                  |
| `/discover?tab=items`      | Items                     |
| `/discover?tab=spells`     | Spells                    |
| `/worlds/[worldId]`        | World details             |

---

## Sample World Descriptions

### Faladrim

"Faladrim is a land of vast forests, steep mountains, and clear rivers shaped by steady ley flows that run beneath its soil. Elves have lived here for ages, building the city of Naath at the heart of the Verdwood, where trade, magic, and law keep peace with the wild lands that surround them."

### Odrun Fell

"A city built in a fallen god-weapon, where guilds rule, delvers vanish, and every choice echoes through tunnels of chitin, ash, and ambition."

### ⚔ Aᴅᴠᴇɴᴛᴜʀᴇ ⚔

"700+ POIs, 400+ Areas, New Subclass Update, 75+ Races, 340+ NPCs, and more to come! Come and Adventure! This is a fan version of The Forgotten Realms..."
