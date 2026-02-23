# Campaigns Page Analysis (/campaigns)

**URL**: https://play.fables.gg/campaigns
**Date**: 2026-02-23

---

## Page Structure

### Header

- **Title**: "Campaigns" (h1)
- **Subtitle**: "Your active campaigns" (h3)

### Sidebar Navigation

- **Create** (button)
- **Home**
- **Discover**
- **Campaigns** (active)
- **Workshop**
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

## Actions Bar

### Primary Actions

1. **Bulk Delete** - Delete multiple campaigns
2. **Join Campaign** - Join existing campaign (likely via invite code)
3. **Create New** - Create new campaign

---

## Campaign Cards

### Card Structure

Each campaign card contains:

#### Character Info (if exists)

- **Character Name**: e.g., "Cassian Virelle"
- **Character Portrait**: Avatar image

#### Campaign Info

- **Timestamp**: Relative time
  - "5 days ago"
  - "Created 6 days ago"
  - "7 days ago"
  - "Created 9 days ago"
- **Genre Tag**: e.g., "Fantasy"
- **Campaign Title**: e.g., "Legends of Odrun Fell"

#### Actions

- **Continue** - For campaigns with character (ready to play)
- **Finish Setup** - For campaigns without character (needs character creation)

---

## Sample Campaigns Observed

| Character        | Timestamp          | Genre   | Title                         | Action       |
| ---------------- | ------------------ | ------- | ----------------------------- | ------------ |
| Cassian Virelle  | 5 days ago         | Fantasy | Legends of Odrun Fell         | Continue     |
| Dallis Quin      | Created 6 days ago | Fantasy | Journey through Odrun Fell    | Finish Setup |
| Elphira Mistrill | 7 days ago         | Fantasy | An Adventure in ⚔ Aᴅᴠᴇɴᴛᴜʀᴇ ⚔ | Continue     |
| -                | Created 9 days ago | Fantasy | Quests of Odrun Fell          | Finish Setup |
| -                | Created 9 days ago | Fantasy | The Chronicles of Odrun Fell  | Finish Setup |

---

## Campaign States

1. **Setup Required** (`Finish Setup`)
   - No character selected
   - Campaign created but not ready to play
   - Route: `/[campaignId]/lobby/character-select`

2. **Ready to Play** (`Continue`)
   - Character exists
   - Can resume gameplay
   - Route: `/[campaignId]/play`

---

## Key Observations

1. **Character-First Display**: Shows character name prominently if exists
2. **Two States**: Continue vs Finish Setup based on character existence
3. **Timestamp Variants**: "X days ago" vs "Created X days ago"
4. **Genre Tagging**: All campaigns have genre tags
5. **Bulk Operations**: Bulk delete available
6. **Join Flow**: Join by invite code supported

---

## Components Needed

1. `CampaignsHeader` - Title + subtitle
2. `CampaignsActionsBar` - Bulk Delete, Join, Create buttons
3. `CampaignCard` - Individual campaign card
4. `CampaignGrid` - Grid layout for campaigns
5. `CharacterPortrait` - Small avatar display
6. `GenreTag` - Genre badge
7. `CampaignActionButton` - Continue/Finish Setup button
8. `JoinCampaignModal` - Join by invite code
9. `CreateCampaignModal` - New campaign creation
10. `BulkDeleteModal` - Confirm bulk delete

---

## Routes

| Route                                  | Description             |
| -------------------------------------- | ----------------------- |
| `/campaigns`                           | Campaign list           |
| `/[campaignId]/play`                   | Campaign play interface |
| `/[campaignId]/lobby/character-select` | Character selection     |
