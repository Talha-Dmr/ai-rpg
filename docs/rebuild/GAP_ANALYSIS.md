# Gap Analysis: Dokümantasyon vs Implementasyon

Tarih: 2026-02-28

Bu doküman, reverse engineering dokümantasyonu (NOTES.md, ENDPOINTS.md, STATUS.md) ile mevcut implementasyon arasındaki farkları detaylı olarak listeler.

---

## 1. Backend Surfaces Overview

| Surface                                  | Dokümantasyon | Implementasyon     | Durum     |
| ---------------------------------------- | ------------- | ------------------ | --------- |
| `api.fables.gg/rest/v1/*` (PostgREST)    | ✅ Detaylı    | ✅ Supabase direct | OK        |
| `server.fables.gg/api/*` (Control Plane) | ✅ Detaylı    | ⚠️ Partial         | Eksik var |
| `play.fables.gg/api/*` (Next.js Routes)  | ✅ Detaylı    | ❌ None            | YOK       |

---

## 2. Modül Bazlı Eksikler

### 2.1) Campaign Management

#### Var Olan ✅

- `GET/POST/PATCH/DELETE /campaigns` - CRUD
- `campaigns_profiles` table (party membership)
- `invite_code` field
- `join/leave/kick` operations

#### Eksik Olan ❌

| Endpoint/Feature                                                                        | Dokümantasyon | Öncelik |
| --------------------------------------------------------------------------------------- | ------------- | ------- |
| `GET /rpc/get_campaigns_screen_campaigns`                                               | LIVE captured | Yüksek  |
| `GET /rpc/get_campaign_lobby_world`                                                     | LIVE captured | Yüksek  |
| `GET /rpc/get_host_subscription`                                                        | LIVE captured | Yüksek  |
| `GET /rpc/get_campaign_entities`                                                        | LIVE captured | Orta    |
| `POST /rpc/get_total_carrying_weight_campaign`                                          | LIVE captured | Düşük   |
| `campaign_invites` table                                                                | LIVE captured | Orta    |
| `PATCH campaigns` with `combat_on`, `hide_unknown_entities`, `model_mode`, `started_at` | LIVE captured | Orta    |

### 2.2) Lobby + Character Select

#### Var Olan ✅

- `GET /campaigns/{id}/lobby`
- `POST /campaigns/{id}/select-character`
- `campaigns_profiles` membership

#### Eksik Olan ❌

| Endpoint/Feature                  | Dokümantasyon                                                    | Öncelik |
| --------------------------------- | ---------------------------------------------------------------- | ------- |
| `POST /rpc/select_base_character` | LIVE captured (p_base_character_id, p_campaign_id, p_profile_id) | Yüksek  |
| `GET /rpc/get_campaign_lobby`     | LIVE captured (returns is_host, is_admin, character_id, etc.)    | Yüksek  |
| Start Campaign transition sync    | LIVE captured (PATCH campaigns with combat_on, started_at, etc.) | Orta    |
| Realtime broadcast                | LIVE captured                                                    | Düşük   |

### 2.3) Play (Events -> GM)

#### Var Olan ✅

- `POST /events` - Create event
- `GET /events` - List events
- `POST /gm-response` - Sync GM response
- `POST /v2/gm-response` - SSE streaming
- `POST /v2/encounter-gm-response` - SSE streaming

#### Eksik Olan ❌

| Endpoint/Feature                                                                           | Dokümantasyon | Öncelik |
| ------------------------------------------------------------------------------------------ | ------------- | ------- |
| `events.entities` field (areas, items, races, spells, classes, monsters, characters, pois) | LIVE captured | Yüksek  |
| `events.command_used` field                                                                | LIVE captured | Orta    |
| `events.processed` field                                                                   | LIVE captured | Orta    |
| `events_character_mentions` table writes                                                   | LIVE captured | Orta    |
| `events_roll` table writes                                                                 | LIVE captured | Yüksek  |
| `events_choices_rolls` table                                                               | LIVE captured | Orta    |
| `context_blocks` table                                                                     | LIVE captured | Düşük   |

### 2.4) Encounter/Combat

#### Var Olan ✅

- `POST /encounters/start`
- `POST /encounters/end-turn`
- `POST /encounters/run-npc-turn`
- `POST /encounters/end`
- Combatant management (add/remove/heal/damage)

#### Eksik Olan ❌

| Endpoint/Feature                                        | Dokümantasyon                                   | Öncelik |
| ------------------------------------------------------- | ----------------------------------------------- | ------- |
| `POST /api/start-encounter-flow`                        | LIVE captured (eventChoiceRollId param)         | Yüksek  |
| `POST /api/handle-player-attack-roll`                   | CHUNK derived (attacks array, endTurn, message) | Orta    |
| Encounter roll-choice flow (PATCH events_choices_rolls) | LIVE captured                                   | Orta    |

### 2.5) Workshop (Template World Authoring)

#### Var Olan ✅

- Basic `template_*` CRUD for worlds, areas, characters, items, spells, races, classes, factions, monsters, feats
- Workshop router with base*\* and template*\* operations

#### Eksik Olan ❌

| Table/Feature                                | Dokümantasyon | Öncelik |
| -------------------------------------------- | ------------- | ------- |
| `template_worlds_access` table               | LIVE captured | Yüksek  |
| `template_pages` table                       | LIVE captured | Orta    |
| `page_contents` table                        | LIVE captured | Orta    |
| `template_page_history` table                | LIVE captured | Düşük   |
| `template_quest_steps` table                 | LIVE captured | Yüksek  |
| `template_quest_paths` table                 | LIVE captured | Yüksek  |
| `template_quest_step_set_scene_characters`   | LIVE captured | Orta    |
| `template_quest_step_set_scene_monsters`     | LIVE captured | Orta    |
| `template_quest_step_set_scene_items`        | LIVE captured | Orta    |
| `template_quest_step_set_scene_pois`         | LIVE captured | Orta    |
| `template_characters_damage_traits`          | LIVE captured | Düşük   |
| `template_characters_factions`               | LIVE captured | Düşük   |
| `template_characters_condition_immunities`   | LIVE captured | Düşük   |
| `GET /rpc/get_template_mentionable_entities` | LIVE captured | Orta    |
| `one_shots` table                            | LIVE captured | Orta    |

### 2.6) Base Content Library (Workshop)

#### Var Olan ✅

- Basic CRUD for `base_characters`, `base_monsters`, `base_items`, `base_spells`, `base_races`, `base_classes`, `base_factions`, `base_feats`

#### Eksik Olan ❌

| Table/Feature                          | Dokümantasyon | Öncelik |
| -------------------------------------- | ------------- | ------- |
| `base_characters_damage_traits`        | LIVE captured | Düşük   |
| `base_characters_factions`             | LIVE captured | Düşük   |
| `base_characters_condition_immunities` | LIVE captured | Düşük   |
| `base_character_subclasses`            | LIVE captured | Düşük   |
| `base_character_resources`             | LIVE captured | Düşük   |
| `base_monsters_actions`                | LIVE captured | Orta    |
| `base_monsters_damage_traits`          | LIVE captured | Düşük   |
| `base_monsters_condition_immunities`   | LIVE captured | Düşük   |
| `base_items_damage_traits`             | LIVE captured | Düşük   |
| `base_items_condition_immunities`      | LIVE captured | Düşük   |
| `base_class_spells`                    | LIVE captured | Orta    |
| `base_class_resources`                 | LIVE captured | Düşük   |
| `base_class_features`                  | LIVE captured | Düşük   |

### 2.7) Image Studio

#### Var Olan ✅

- `POST /image-studio` - Basic generation
- `POST /image-studio/custom` - Custom generation
- `POST /image-studio/background-removal`
- `GET /image-studio/credits`
- `profiles_images` table

#### Eksik Olan ❌

| Feature                                              | Dokümantasyon | Öncelik |
| ---------------------------------------------------- | ------------- | ------- |
| `sourceImageUrls` param for edit/combine modes       | LIVE captured | Orta    |
| `numInferenceSteps` param                            | LIVE captured | Düşük   |
| `artStyle`, `theme`, `additionalInstructions` params | LIVE captured | Düşük   |

### 2.8) Profile & Notifications

#### Var Olan ✅

- `GET/PATCH /profile`
- `GET /notifications`
- `POST /notifications/{id}/read`
- `POST /notifications/read-all`
- `profiles` table
- `profile_notifications` table

#### Eksik Olan ❌

| Endpoint/Feature                            | Dokümantasyon                                        | Öncelik |
| ------------------------------------------- | ---------------------------------------------------- | ------- |
| `POST /api/profile-picture`                 | LIVE captured (finalize avatar after storage upload) | Orta    |
| `GET /api/email-preferences`                | LIVE captured                                        | Düşük   |
| `POST /api/resend-opt-in-email`             | LIVE captured                                        | Düşük   |
| `POST /storage/v1/object/profile_pictures/` | Supabase storage                                     | Düşük   |

### 2.9) Billing/Credits (Passive)

#### Var Olan ✅

- Basic credit tracking in `user_credits` table

#### Eksik Olan ❌

| Endpoint                          | Dokümantasyon                                       | Öncelik |
| --------------------------------- | --------------------------------------------------- | ------- |
| `POST /api/checkout-credits`      | LIVE captured (priceLookupKey, userId, redirectUrl) | Orta    |
| `POST /api/checkout`              | LIVE captured (subscription flow)                   | Düşük   |
| `POST /api/create-portal-session` | LIVE captured                                       | Düşük   |
| `subscriptions` table reads       | LIVE captured                                       | Düşük   |

### 2.10) Next.js App Routes (`play.fables.gg/api/*`)

#### Var Olan ✅

- None (tüm Next.js routes eksik)

#### Eksik Olan ❌

| Endpoint                    | Dokümantasyon                                            | Öncelik |
| --------------------------- | -------------------------------------------------------- | ------- |
| `POST /api/create-campaign` | LIVE captured (templateWorldId, campaignName, requestId) | Yüksek  |
| `POST /api/join-campaign`   | LIVE captured (campaignId, inviteCode, requestId)        | Yüksek  |

---

## 3. Database Schema Eksikleri

### 3.1) Events Tables

```sql
-- Eksik: events_roll tablosu (HALLOLDU ama kullanılmıyor)
-- Eksik: events_character_mentions tablosu (HALLOLDU ama kullanılmıyor)
-- Eksik: events_choices_rolls tablosu
-- Eksik: context_blocks tablosu
```

### 3.2) Campaign Tables

```sql
-- Eksik: campaign_invites tablosu
-- Eksik: campaigns.combat_on field
-- Eksik: campaigns.hide_unknown_entities field
-- Eksik: campaigns.model_mode field
-- Eksik: campaigns.started_at field
-- Eksik: campaigns.last_played_at field
```

### 3.3) Workshop Tables

```sql
-- Eksik: template_worlds_access tablosu
-- Eksik: template_pages tablosu
-- Eksik: page_contents tablosu
-- Eksik: template_page_history tablosu
-- Eksik: template_quest_steps tablosu
-- Eksik: template_quest_paths tablosu
-- Eksik: template_quest_step_set_scene_* tabloları
-- Eksik: one_shots tablosu
```

### 3.4) Character Tables

```sql
-- Eksik: base_characters_damage_traits
-- Eksik: base_characters_factions
-- Eksik: base_characters_condition_immunities
-- Eksik: base_character_subclasses
-- Eksik: base_character_resources
-- Eksik: base_monsters_actions
-- Eksik: base_class_spells
-- Eksik: base_class_resources
-- Eksik: base_class_features
```

---

## 4. RPC Functions Eksikleri

| RPC                                  | Durum    | Öncelik |
| ------------------------------------ | -------- | ------- |
| `get_campaigns_screen_campaigns`     | ❌ Eksik | Yüksek  |
| `get_campaign_lobby_world`           | ❌ Eksik | Yüksek  |
| `get_campaign_lobby`                 | ❌ Eksik | Yüksek  |
| `get_host_subscription`              | ❌ Eksik | Yüksek  |
| `get_campaign_entities`              | ❌ Eksik | Orta    |
| `select_base_character`              | ❌ Eksik | Yüksek  |
| `select_campaign_character`          | ❌ Eksik | Yüksek  |
| `get_total_carrying_weight_campaign` | ❌ Eksik | Düşük   |
| `get_template_mentionable_entities`  | ❌ Eksik | Orta    |

---

## 5. Öncelikli Yapılacaklar (Sıralı)

### Phase 1: Kritik Eksikler (Oyun döngüsü için gerekli)

1. **RPC Functions**
   - `get_campaigns_screen_campaigns` - Campaign list screen
   - `get_campaign_lobby` - Lobby display
   - `get_campaign_lobby_world` - World info in lobby
   - `select_base_character` - Base character selection
   - `select_campaign_character` - Character selection

2. **Event Fields**
   - `entities` JSONB field
   - `command_used` field
   - `processed` field
   - Integration with `events_roll` and `events_character_mentions`

3. **Campaign Fields**
   - `combat_on`
   - `started_at`
   - `last_played_at`
   - `model_mode`
   - `hide_unknown_entities`

### Phase 2: Workshop Tamamlama

1. **Quest System**
   - `template_quest_steps` table
   - `template_quest_paths` table
   - `template_quest_step_set_scene_*` tables

2. **Lore/Pages**
   - `template_pages` table
   - `page_contents` table

3. **Access Control**
   - `template_worlds_access` table

### Phase 3: Character Sheet Completeness

1. **Join Tables**
   - `*_damage_traits`
   - `*_condition_immunities`
   - `*_factions`
   - `*_resources`

2. **Class Features**
   - `base_class_spells`
   - `base_class_features`

### Phase 4: Passive Features

1. **Billing** (Passive - redirect only)
2. **Email Preferences**
3. **Storage Integration**

---

## 6. Coverage Summary

| Module                   | RE Coverage | Build Coverage | Gap |
| ------------------------ | ----------- | -------------- | --- |
| Campaign Management      | 5/5         | 3/5            | 40% |
| Lobby + Character Select | 5/5         | 3/5            | 40% |
| Play (Events -> GM)      | 4/5         | 3/5            | 40% |
| Encounter/Combat         | 4/5         | 3.5/5          | 25% |
| Workshop Authoring       | 4/5         | 2/5            | 60% |
| Image Studio             | 4/5         | 3.5/5          | 25% |
| Billing/Credits          | 4/5         | 1/5            | 80% |
| Settings/Account         | 4/5         | 3/5            | 40% |

**Overall Build Coverage: ~55%** (RE Coverage: 82.2%)

---

## 7. Sonuç

En kritik eksiklikler:

1. **RPC Functions** - Campaign list ve lobby için gerekli
2. **Quest System** - Workshop'ta tamamen eksik
3. **Event Fields** - entities, command_used, processed
4. **Campaign State Fields** - combat_on, started_at, model_mode

Bu eksikler giderilmeden oyun döngüsü tam olarak çalışmayacaktır.
