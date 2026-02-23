# Endpoint Map (Redacted)

This document lists observed backend endpoints and their *minimal* schemas as seen from the frontend.
No secret values are recorded.

Legend:
- `LIVE`: captured in an authenticated browser session via Playwright.
- `CHUNK`: discovered via frontend JS chunk strings (not necessarily triggered yet).

## A) `api.fables.gg` (Supabase PostgREST + RPC)

### A.1) `POST /rest/v1/events` (LIVE)
Purpose:
- Persist the player action/message as an event row, then the app triggers GM generation.

Observed request shape (body is an array with 1 object):
- `campaign_id`: string (uuid)
- `character_id`: number
- `command_used`: string (observed `talk`)
- `role`: string (`player`)
- `content`: string
- `profile_id`: string (uuid)
- `request_id`: string (uuid; correlates with `server.fables.gg` calls)
- `entities`: object with arrays:
  - `areas`, `items`, `races`, `spells`, `classes`, `monsters`, `characters`, `points_of_interest`
- `processed`: boolean (observed `true`)

Notes:
- This call happens immediately on send.
- Subsequent server-side calls use the same correlation id (`request_id`).

### A.1b) Player message in `GM Continue Mode = Continue` (LIVE, 2026-02-17)
Trigger:
- In `/play`, switch `GM Continue Mode` from `Manual` to `Continue`.
- Send a normal player message.

Observed writes:
- `POST /rest/v1/events` => `201`
- `POST https://server.fables.gg/api/gm-response` => `200`

Observed non-result:
- No `/api/v2/*` request was emitted in this flow.

Artifact:
- `.playwright-cli/network-2026-02-17T12-36-19-018Z.log`

### A.2) Common campaign/lobby RPCs (LIVE)
Observed:
- `GET /rest/v1/rpc/get_campaign_lobby_world?p_campaign_id=<campaign_uuid>`
- `GET /rest/v1/rpc/get_campaign_lobby?p_campaign_id=<campaign_uuid>`
- `GET /rest/v1/rpc/get_host_subscription?p_campaign_id=<campaign_uuid>`
- `GET /rest/v1/rpc/get_campaign_entities?p_campaign_id=<campaign_uuid>&include_5e_defaults=true&p_users_character_id=<character_id>&p_include_images=true`
- `POST /rest/v1/rpc/get_total_carrying_weight_campaign`

Role/permission-related response keys observed (LIVE, sanitized):
- `GET /rest/v1/rpc/get_campaign_lobby`
  - Returns array rows with keys including:
    - `is_host`
    - `is_admin`
    - `character_id` (nullable for members who joined but have not selected a character yet)
    - `profile_id`
    - `subscription_plan`
    - plus display fields (`campaign_name`, `character_name`, `image`, `username`)

- `GET /rest/v1/rpc/get_host_subscription`
  - Returns host-subscription data keys:
    - `plan`
    - `credits`
    - `free_trial`

### A.2b) Lobby: character-select write (LIVE)
Selecting a prefab/base character in `/<campaignId>/lobby/character-select` triggered:
- `POST /rest/v1/rpc/select_base_character`
  - Body keys observed (live captured):
    - `p_base_character_id`
    - `p_campaign_id`
    - `p_profile_id`

### A.2e) Lobby: character-select (existing character) write (LIVE)
Selecting a character in `/<campaignId>/lobby/character-select` (the flow that navigates into `/<campaignId>/lobby`) triggered:
- `POST /rest/v1/rpc/select_campaign_character`
  - Body keys observed (live captured):
    - `p_campaign_id`
    - `p_character_id`
    - `p_profile_id`
  - Response (200) key-shape observed:
    - full selected character row (wide schema), including identifiers and state such as:
      - `id`, `campaign_id`, `profile_id`, `name`, `slug`, `in_party`, `is_npc`
      - sheet fields (`level`, `hp`, `ac`, `xp`, stats, skills, etc.)
  - UI trigger reconfirmed (2026-02-17):
    - from character card details modal (`Character Sheet/...` tabs), clicking `Select` fires this RPC and transitions to `/<campaignId>/play`.

### A.2c) Campaign invites (LIVE)
Inviting a friend from `/<campaignId>/lobby` triggered:
- `POST /rest/v1/campaign_invites`
  - Body keys observed (live captured):
    - `campaign_id`
    - `creator_profile_id`
    - `expires_at`
    - `hashed_code`
Notes:
- In the invite modal, clicking `Get a new one.` triggers the same `POST /rest/v1/campaign_invites` write with the same body keys (likely rotates/regenerates the invite code). No explicit delete was observed in this capture.

### A.2d) Campaign membership / party management (LIVE)
From party management surfaces (`/<campaignId>/lobby` and `/play` -> left sidebar `Party` modal), managing party members triggered:

Kick a player (host action):
- `DELETE /rest/v1/campaigns_profiles`
  - Body keys: not observed (delete request; likely uses querystring filters)
  - Query keys observed (LIVE recapture, 2026-02-16):
    - `profile_id=eq.<uuid>`
    - `campaign_id=eq.<uuid>`
  - Response observed: `204`

Associated character state update during kick:
- `PATCH /rest/v1/characters` (observed with `id=eq.<character_id>` filter)
  - Body keys observed (live captured):
    - `in_party`
    - `is_npc`
    - `profile_id`
  - Response observed: `204`

### A.2f) Lobby -> Start Campaign transition sync (LIVE)
Trigger:
- Host clicks `Start Campaign` in `/<campaignId>/lobby` while party members are present.

Observed writes (host-side):
- `PATCH /rest/v1/campaigns`
  - Body keys observed:
    - `combat_on`
    - `hide_unknown_entities`
    - `model_mode`
    - `started_at`
- `PATCH /rest/v1/characters` (query included `campaign_id` and `point_of_interest_id`)
  - Body keys observed:
    - `seen`
- `PATCH /rest/v1/points_of_interest` (query included `id` and `campaign_id`)
  - Body keys observed:
    - `mentioned`
    - `seen`
- `POST /realtime/v1/api/broadcast`
  - Body keys observed:
    - `messages`
- `PATCH /rest/v1/campaigns`
  - Body keys observed:
    - `last_played_at`

Observed cross-client reads/navigation after start (host + joined player):
- Client route transition:
  - `GET /<campaignId>/play?_rsc=...`
- Campaign/lobby bootstrap reads:
  - `GET /rest/v1/rpc/get_campaign_lobby`
  - `GET /rest/v1/rpc/get_host_subscription`
  - `GET /rest/v1/campaigns` (expanded nested select)
  - `GET /rest/v1/events` (recent timeline window)
  - `GET /rest/v1/areas`
  - `GET /rest/v1/characters` (multiple projections)
  - `GET /rest/v1/rpc/get_campaign_entities`
  - `GET /rest/v1/context_blocks`

Leave a campaign (player action from Campaigns list -> campaign dropdown -> `Leave`):
- `DELETE /rest/v1/campaigns_profiles`
  - Body keys: not observed (delete request; likely uses querystring filters)
- `PATCH /rest/v1/characters`
  - Body keys observed (live captured):
    - `in_party`
    - `is_npc`
    - `profile_id`

### A.3) Campaigns screen bootstrap (LIVE)
Observed when visiting `https://play.fables.gg/` and/or `https://play.fables.gg/campaigns` while authenticated:
- `GET /rest/v1/profiles`
- `GET /rest/v1/subscriptions`
- `GET /rest/v1/profile_notifications`
- `GET /rest/v1/rpc/get_campaigns_screen_campaigns`

### A.3b) `get_campaigns_screen_campaigns` response shape (LIVE)
Observed via authenticated `/campaigns` navigation capture (`200`):
- Top-level type: `array`
- Array length observed: `4` (sample session)
- Row keys observed (sanitized):
  - `campaign_created_at`
  - `campaign_id`
  - `campaign_last_played_at`
  - `campaign_name`
  - `campaign_started_at`
  - `characters`
  - `creator_profile_id`
  - `world_description`
  - `world_image`
  - `world_name`
  - `world_theme`

### A.3c) Settings / notifications reads+writes (LIVE)
Route discovery (authenticated):
- `/settings` -> 404
- `/account` -> valid settings surface
- `/notifications` -> valid in-app notifications feed

Observed on `GET https://play.fables.gg/account?tab=notifications`:
- `GET /api/email-preferences`
  - Response key-shape observed:
    - `object`
    - `has_more`
    - `data`
    - `is_contact`
- `POST /api/resend-opt-in-email`
  - Trigger: `Resend confirmation email` button
  - Request body keys observed: none (`null` / empty body)
  - Response observed: `401` with key-shape:
    - `error`

Observed on `GET https://play.fables.gg/notifications`:
- `GET /rest/v1/profile_notifications` with unread filter:
  - includes `read_at=is.null`
  - includes `limit=10`
- `GET /rest/v1/profile_notifications` all notifications tab:
  - includes `offset=0`
  - includes `limit=20`
Notes:
- In current two-account capture both sessions had empty feeds (`No unread notifications` / `No notifications yet`), so no mark-read write could be triggered.

Additional mark-read contract capture (LIVE, 2026-02-18):
- `PATCH /rest/v1/profile_notifications?recipient_profile_id=eq.<profile_uuid>&read_at=is.null` => `200`
  - body observed:
    - `read_at` (ISO timestamp)
  - response observed:
    - `[]` (no unread rows matched in current account state)

Additional `account` tab/profile writes (LIVE, 2026-02-17):
- `PATCH /rest/v1/profiles?id=eq.<profile_uuid>` -> `204`
  - Trigger: editing profile bio (`Profile` tab) and clicking `Save`.
- `POST /storage/v1/object/profile_pictures/<generated_name>` -> `200`
  - Trigger: changing avatar image in `Profile` tab.
- `POST https://server.fables.gg/api/profile-picture` -> `200`
  - Trigger: same avatar update flow after storage upload.
  - Notes:
    - This endpoint finalizes profile-picture update after object upload.
    - Followed by a fresh `GET /rest/v1/profiles` read refresh.

### A.3b) Image Studio: recent generations list (LIVE)
Observed on `https://play.fables.gg/image-studio`:
- `GET /rest/v1/profiles_images`

Observed query shape (redacted):
- `select`: includes `id,url,prompt,source,mode,model,created_at`
- filter: `profile_id=eq.<uuid>`
- pagination: `offset`, `limit`
- ordering: `order=id.desc`

### A.4) Workshop / template world authoring (LIVE)
Observed when visiting `https://play.fables.gg/workshop` and creating/opening a template world under `https://play.fables.gg/worlds/<template_world_id>`:

List accessible template worlds:
- `GET /rest/v1/template_worlds_access` (includes nested `template_worlds` selection in practice)

Create a new template world (via Workshop -> Worlds -> `Create World`):
- `HEAD /rest/v1/template_worlds` (seen as a preflight/existence/count-style call)
- `POST /rest/v1/template_worlds`
  - Body keys (live captured):
    - `name`
    - `description`
    - `theme`
    - `image`
    - `authors_note`
    - `include_defaults`
    - `is_public`
    - `profile_id`
    - `currency1_name`, `currency1_slug`
    - `currency2_name`, `currency2_slug`
    - `currency3_name`, `currency3_slug`
- `POST /rest/v1/template_worlds_access`
  - Body keys (live captured):
    - `template_world_id`
    - `profile_id`
    - `permission`

Update/edit template world fields (LIVE):
- Inline edits on `https://play.fables.gg/worlds/<template_world_id>`:
  - `PATCH /rest/v1/template_worlds`
    - Body keys observed (live captured):
      - `description`
      - `authors_note`

Template world editor reads (examples observed; queries typically filter by `template_world_id`):
- `GET /rest/v1/template_worlds` (world metadata)
- `GET /rest/v1/template_pages`
- `GET /rest/v1/template_areas`
- `GET /rest/v1/template_points_of_interest`
- `GET /rest/v1/template_characters`
- `GET /rest/v1/template_races`
- `GET /rest/v1/template_classes`
- `GET /rest/v1/template_factions`
- `GET /rest/v1/template_monsters`
- `GET /rest/v1/template_items`
- `GET /rest/v1/template_spells`
- `GET /rest/v1/template_quests`
- `GET /rest/v1/one_shots`
- `GET /rest/v1/template_feats`

Template quests: save quest details (LIVE)
- `PATCH /rest/v1/template_quests`
  - Trigger observed: in the template world quest editor, opening the `Edit Quest` dialog and clicking `Save Quest`.
  - Typical query shape (redacted):
    - `?id=eq.<template_quest_uuid>&template_world_id=eq.<template_world_uuid>&select=id,title,description,gm_hook_instructions`
  - Body keys (LIVE captured; key-shape only, values redacted):
    - `title`
    - `description`
    - `gm_hook_instructions`
    - `given_by_character_id`
    - `point_of_interest_id`
    - `image`
    - `tags[]`
    - `quest_prereq` (nullable)

Template quests: set-scene entity picker reads (LIVE)
Observed while editing a quest step path's "Completion Scene Setup" and opening the `Add entities to scene` picker:
- `GET /rest/v1/template_points_of_interest`
- `GET /rest/v1/template_characters`
- `GET /rest/v1/template_monsters`
- `GET /rest/v1/template_items`

Template quest step/path writes (LIVE, breakthrough)
Observed in `.../worlds/<template_world_id>/quests/<template_quest_id>/edit` -> `Edit Quest Step` dialog -> `Save`:

- `PATCH /rest/v1/template_quest_steps`
  - Typical query shape:
    - `?id=eq.<quest_step_id>&template_world_id=eq.<template_world_id>&select=*`
  - Body keys observed:
    - `title`
    - `gm_instructions`
    - `image`

- `PATCH /rest/v1/template_quest_paths`
  - Typical query shape:
    - `?id=eq.<path_id>&template_world_id=eq.<template_world_id>&select=*`
  - Body keys observed:
    - `parent_step_id`
    - `child_step_id`
    - `title`
    - `trigger`
    - `outcome`
    - `xp_reward`

Completion scene set-scene table writes observed in same save cycle:
- `DELETE /rest/v1/template_quest_step_set_scene_characters`
- `DELETE /rest/v1/template_quest_step_set_scene_monsters`
- `DELETE /rest/v1/template_quest_step_set_scene_items`
- `DELETE /rest/v1/template_quest_step_set_scene_pois`

Observed query filters:
- base cleanup: `quest_step_id`, `template_world_id`
- path-scoped cleanup: `quest_step_id`, `template_world_id`, `path_id`

Notes:
- In live captures, we observed delete/cleanup writes for all `template_quest_step_set_scene_*` tables.
- We also observed create/upsert-style write for POI set-scene:
  - `POST /rest/v1/template_quest_step_set_scene_pois`
  - Query included explicit columns:
    - `quest_step_id,name,description,appearance,map_image,image,trigger,template_world_id,path_id`
  - Body shape observed as JSON array. In current captures the array-item keys were:
    - `path_id, quest_step_id, template_world_id, trigger`
  - Note: optional POI override fields (`description`, `appearance`, `image`, `map_image`) are present in `columns=` but may be omitted in body when unset.
- We also observed create/upsert attempts for scene entities (LIVE; status currently `400`):
  - `POST /rest/v1/template_quest_step_set_scene_characters`
    - `columns=` key-shape:
      - `quest_step_id,character_id,poi_map_x,poi_map_y,point_of_interest_id,trigger,template_world_id,path_id`
    - JSON-array body item keys (live captured):
      - `character_id, path_id, poi_map_x, poi_map_y, point_of_interest_id, quest_step_id, template_world_id, trigger`
  - `POST /rest/v1/template_quest_step_set_scene_monsters`
    - `columns=` key-shape:
      - `quest_step_id,monster_id,poi_map_x,poi_map_y,quantity,point_of_interest_id,trigger,template_world_id,path_id`
    - JSON-array body item keys (live captured):
      - `monster_id, path_id, poi_map_x, poi_map_y, point_of_interest_id, quantity, quest_step_id, template_world_id, trigger`
  - `POST /rest/v1/template_quest_step_set_scene_items`
    - `columns=` key-shape:
      - `quest_step_id,item_id,poi_map_x,poi_map_y,quantity,point_of_interest_id,trigger,template_world_id,path_id`
    - JSON-array body item keys (live captured):
      - `item_id, path_id, poi_map_x, poi_map_y, point_of_interest_id, quantity, quest_step_id, template_world_id, trigger`
- Remaining gap: successful (`2xx`) create/upsert for character/monster/item set-scene rows and exact reason for current `400` failures.
- Response-body detail (LIVE, 2026-02-16):
  - `POST /rest/v1/template_quest_step_set_scene_characters` (`400`) returned JSON with keys:
    - `code, details, hint, message`
    - `message`: `invalid input syntax for type uuid: ""`
  - `POST /rest/v1/template_quest_step_set_scene_monsters` (`400`) returned JSON with keys:
    - `code, details, hint, message`
    - `message`: `invalid input syntax for type uuid: ""`
  - This indicates at least one UUID-typed field is being sent as empty string in these payloads.
  - `template_quest_step_set_scene_items` response-body error text is still pending (no item POST in the latest capture cycle).
- A validation blocker was also observed when completion scene POI fields were `null` while schema expected strings; disabling completion-scene toggle allowed save and emitted writes.

Create a template character in a template world (LIVE):
- `POST /rest/v1/template_characters`
  - Body keys observed (live captured; wide payload):
    - identity: `template_world_id`, `profile_id`, `name`, `slug`, `aliases`, `pronouns`, `image`
    - placement: `template_point_of_interest_id`, `poi_map_x`, `poi_map_y`, `x`, `y`
    - type/visibility: `playable`, `is_npc`, `featured`
    - core sheet: `race_id`, `class_id`, `alignment_id`, `level`, `xp`, `hp`, `max_hp`, `ac`, `speed`, `hit_dice_available`
    - abilities: `strength`, `dexterity`, `constitution`, `intelligence`, `wisdom`, `charisma`
    - skills: `acrobatics`, `animal_handling`, `arcana`, `athletics`, `deception`, `history`, `insight`, `intimidation`,
      `investigation`, `medicine`, `nature`, `perception`, `performance`, `persuasion`, `religion`,
      `sleight_of_hand`, `stealth`, `survival`
    - narrative: `brief_description`, `appearance`, `backstory`, `personality`, `mannerisms`

Associated join-table writes observed during create (may be empty arrays):
- `POST /rest/v1/template_characters_damage_traits` (keys observed: `[]`)
- `POST /rest/v1/template_characters_factions` (keys observed: `[]`)
- `POST /rest/v1/template_characters_condition_immunities` (keys observed: `[]`)

Create an area on the world map (LIVE):
- `POST /rest/v1/template_areas`
  - Body shape: array with 1 object
  - Keys observed:
    - `template_world_id`
    - `profile_id`
    - `name`
    - `description`
    - `type`
    - `geom` (geometry)
    - `rotation`
    - `ai_generated`

Update/edit an area (LIVE):
- `PATCH /rest/v1/template_areas`
  - Typical query shape:
    - `?id=eq.<template_area_uuid>&select=*`
  - Body keys observed:
    - `name`
    - `description`
    - `appearance`
    - `image`
    - `map_image`
    - `type`
    - `size`
    - `slug`

Create a point of interest (POI) on the world map (LIVE):
- `POST /rest/v1/template_points_of_interest`
  - Typical query shape:
    - `?select=*`
  - Body keys observed:
    - `template_world_id`
    - `profile_id`
    - `name`
    - `description`
    - `image`
    - `type`
    - `x`
    - `y`
    - `is_starting_location`
    - `slug`

Lore / pages (template world) (LIVE endpoints; body keys captured):
- `POST /rest/v1/template_pages`
  - Typical query shape:
    - `?select=id`
  - Body keys observed (live captured):
    - `template_world_id`
    - `kind`
    - `folder_title`
    - `parent_page_id`
    - `page_content_id`

- `PATCH /rest/v1/template_pages`
  - Typical query shape:
    - `?id=eq.<template_page_uuid>`
  - Body keys observed (live captured):
    - `kind`
    - `page_content_id`

- `POST /rest/v1/page_contents`
  - Typical query shape:
    - `?select=id`
  - Body keys observed (live captured):
    - `author_id`
    - `title`
    - `content`

- `POST /rest/v1/template_page_history`
  - Body keys observed (live captured):
    - `template_world_id`
    - `template_page_id`
    - `page_content_id`

- `GET /rest/v1/rpc/get_template_mentionable_entities`
  - Query keys observed:
    - `p_template_world_id`
    - `include_5e_defaults`

Quests (template world) (LIVE endpoints; body keys partially inferred):
- `GET /rest/v1/template_quests` (list)
  - Observed query shape includes:
    - `template_world_id=eq.<template_world_uuid>`
    - `one_shots=is.null` (filters out quests already promoted to one-shots)
    - `order=title.asc` or `order=created_at.desc`
    - `select=` commonly includes:
      - `id,title,description,gm_hook_instructions,image,difficulty,level_prereq,quest_prereq,intro_video_url,tags,created_at,updated_at,point_of_interest_id,given_by_character_id`
      - nested `point_of_interest:template_points_of_interest(...)`
      - nested `given_by:template_characters!(...)`
      - nested `one_shots()`

- `POST /rest/v1/template_quests` (create)
  - Observed query shape:
    - `?select=id,title,description,gm_hook_instructions`
  - Body keys: not captured via Playwright request-body hooks in this session.
  - Likely includes (inferred from UI required fields + list columns):
    - `template_world_id`
    - `title`
    - `description`
    - `gm_hook_instructions`
    - optional: `image`, `difficulty`, `level_prereq`, `quest_prereq`, `intro_video_url`, `tags`,
      `point_of_interest_id`, `given_by_character_id`, `root_step_id`

- `PATCH /rest/v1/template_quests` (set root step) (LIVE)
  - Observed when saving the first quest step (Create First Step flow).
  - Body keys observed (live captured):
    - `root_step_id`

Quest graph authoring (steps + paths) (LIVE):
- `POST /rest/v1/template_quest_steps` (create step)
  - Body keys observed (live captured):
    - `quest_id`
    - `template_world_id`
    - `title`
    - `gm_instructions`
    - `image`
    - `point_of_interest_id`

- `PATCH /rest/v1/template_quest_steps` (update step)
  - Body keys observed (live captured):
    - `title`
    - `gm_instructions`
    - `image`
    - `point_of_interest_id`

- `POST /rest/v1/template_quest_paths` (create path)
  - Body keys observed (live captured):
    - `quest_id`
    - `template_world_id`
    - `parent_step_id`
    - `child_step_id`
    - `title`
    - `trigger`
    - `outcome`
    - `xp_reward`
    - `completed_at`

- `PATCH /rest/v1/template_quest_paths` (update path)
  - Body keys observed (live captured):
    - `parent_step_id`
    - `child_step_id`
    - `title`
    - `trigger`
    - `outcome`
    - `xp_reward`

Quest completion scene setup (LIVE, partial):
- Writes use a “replace all” pattern (delete then re-insert) when saving a quest step.
- `DELETE /rest/v1/template_quest_step_set_scene_characters`
- `DELETE /rest/v1/template_quest_step_set_scene_monsters`
- `DELETE /rest/v1/template_quest_step_set_scene_items`
- `DELETE /rest/v1/template_quest_step_set_scene_pois`

- `POST /rest/v1/template_quest_step_set_scene_characters` (place character in completion scene)
  - Body keys observed (live captured):
    - `character_id`
    - `path_id`
    - `quest_step_id`
    - `template_world_id`
    - `point_of_interest_id`
    - `poi_map_x`
    - `poi_map_y`
    - `trigger`

- `POST /rest/v1/template_quest_step_set_scene_monsters` (place monster in completion scene)
  - Body keys observed (live captured):
    - `monster_id`
    - `quantity`
    - `path_id`
    - `quest_step_id`
    - `template_world_id`
    - `point_of_interest_id`
    - `poi_map_x`
    - `poi_map_y`
    - `trigger`

- `POST /rest/v1/template_quest_step_set_scene_items` (place item in completion scene)
  - Body keys observed (live captured):
    - `item_id`
    - `quantity`
    - `path_id`
    - `quest_step_id`
    - `template_world_id`
    - `point_of_interest_id`
    - `poi_map_x`
    - `poi_map_y`
    - `trigger`

- `POST /rest/v1/template_quest_step_set_scene_pois` (override POI fields on completion)
  - Body keys observed (live captured):
    - `path_id`
    - `quest_step_id`
    - `template_world_id`
    - `trigger`
    - `description`
    - `appearance`
    - `image`
    - `map_image`

- `GET /rest/v1/one_shots` (quest-related listing)
  - Observed query shape:
    - `template_world_id=eq.<template_world_uuid>`
    - `select=` includes nested `quest:template_quests(...)` and `starting_scene_characters:one_shots_starting_characters(...)`

### A.5) Workshop / base content library authoring (LIVE)
In several Workshop tabs, the app writes to `base_*` tables (a reusable content library surface, distinct from `template_*` world content).

#### A.5.1) Characters (LIVE)
- `POST /rest/v1/base_characters`
  - Body keys (live captured):
    - `name`, `slug`, `aliases`, `pronouns`
    - `brief_description`, `appearance`, `backstory`, `personality`, `mannerisms`
    - `race_id`, `class_id`, `alignment_id`
    - `level`, `xp`
    - `hp`, `max_hp`, `ac`, `speed`, `hit_dice_available`
    - stats + skills: `strength`, `dexterity`, `constitution`, `intelligence`, `wisdom`, `charisma`,
      `acrobatics`, `animal_handling`, `arcana`, `athletics`, `deception`, `history`, `insight`, `intimidation`,
      `investigation`, `medicine`, `nature`, `perception`, `performance`, `persuasion`, `religion`,
      `sleight_of_hand`, `stealth`, `survival`
    - `image`
    - visibility: `is_public`, `is_discoverable`
    - `author_id`

Update/edit (from the character details modal -> `Edit` -> `Submit`):
- `PATCH /rest/v1/base_characters`
  - Body keys (live captured): (appears to re-send the full character sheet payload)
    - `name`, `slug`, `aliases`, `pronouns`
    - `brief_description`, `appearance`, `backstory`, `personality`, `mannerisms`
    - `race_id`, `class_id`, `alignment_id`
    - `level`, `xp`
    - `hp`, `max_hp`, `ac`, `speed`, `hit_dice_available`
    - stats + skills (same set as create)
    - `image`
    - visibility: `is_public`, `is_discoverable`

Associated “replace all” writes observed during save:
- `DELETE /rest/v1/base_characters_condition_immunities`
- `DELETE /rest/v1/base_characters_damage_traits`
- `DELETE /rest/v1/base_characters_factions`
- `DELETE /rest/v1/base_character_subclasses`
- `DELETE /rest/v1/base_character_resources`
- `POST /rest/v1/base_characters_condition_immunities` (JSON array; item shape not expanded here)
- `POST /rest/v1/base_characters_damage_traits` (JSON array; item shape not expanded here)
- `POST /rest/v1/base_characters_factions` (JSON array; item shape not expanded here)
- `POST /rest/v1/base_character_resources`
  - Body keys (live captured): `author_id`, `base_character_id`, `resource_id`, `current_value`

Also observed readbacks during/after save:
- `GET /rest/v1/base_characters`
- `GET /rest/v1/base_class_resources`
- `GET /rest/v1/base_class_features`

#### A.5.2) Monsters (LIVE)
- `POST /rest/v1/base_monsters`
  - Body keys (live captured):
    - `name`, `slug`
    - `description`, `appearance`
    - `size`, `type`, `cr`
    - `hp`, `min_hp`, `max_hp`, `ac`, `xp`
    - stats: `strength`, `dexterity`, `constitution`, `intelligence`, `wisdom`, `charisma`
    - `languages`
    - `image`
    - visibility: `is_public`
    - `profile_id`

Associated writes observed:
- `DELETE /rest/v1/base_monsters_damage_traits`
- `DELETE /rest/v1/base_monsters_condition_immunities`
- `POST /rest/v1/base_monsters_actions`
  - Body keys (live captured): `base_monster_id`, `name`, `description`, `profile_id`, `is_public`
- `POST /rest/v1/base_monsters_condition_immunities` (JSON array)
- `POST /rest/v1/base_monsters_damage_traits` (JSON array)

Also observed:
- `GET /rest/v1/base_monsters`

Update/edit (from the monster details modal -> `Edit` -> `Submit`):
- `PATCH /rest/v1/base_monsters`
  - Body keys (live captured): (appears to re-send the full monster sheet payload)
    - `name`, `slug`
    - `description`, `appearance`
    - `size`, `type`, `cr`
    - `hp`, `min_hp`, `max_hp`, `ac`, `xp`
    - stats: `strength`, `dexterity`, `constitution`, `intelligence`, `wisdom`, `charisma`
    - `languages`
    - `image`
    - `is_public`
    - `profile_id`

Associated writes observed during update:
- `DELETE /rest/v1/base_monsters_damage_traits`
- `DELETE /rest/v1/base_monsters_condition_immunities`
- `POST /rest/v1/base_monsters_actions`
  - Body keys (live captured, update path): `id`, `base_monster_id`, `name`, `description`, `profile_id`, `is_public`
- `POST /rest/v1/base_monsters_condition_immunities` (JSON array)
- `POST /rest/v1/base_monsters_damage_traits` (JSON array)

#### A.5.3) Items (LIVE)
- `POST /rest/v1/base_items`
  - Body keys (live captured):
    - `name`, `slug`
    - `type`, `category`, `rarity`
    - `description`, `appearance`
    - `image`
    - `weight_quantity`, `weight_unit`
    - `cost_quantity`, `currency_unit`
    - flags: `is_magic`, `is_public`, `is_discoverable`
    - `author_id`

Update/edit (from the item details modal -> `Edit` -> `Save Item`):
- `PATCH /rest/v1/base_items`
  - Body keys (live captured):
    - `name`, `slug`
    - `type`, `category`, `rarity`
    - `description`, `appearance`
    - `image`
    - `weight_quantity`, `weight_unit`
    - `cost_quantity`, `currency_unit`
    - flags: `is_magic`, `is_public`, `is_discoverable`
    - `author_id`
    - also observed on patch: `bonus`, `equip_slot` (even for non-equipment items)

Associated writes observed:
- `DELETE /rest/v1/base_items_damage_traits`
- `DELETE /rest/v1/base_items_condition_immunities`
- `POST /rest/v1/base_items_damage_traits` (JSON array)
- `POST /rest/v1/base_items_condition_immunities` (JSON array)

#### A.5.4) Spells (LIVE)
- `POST /rest/v1/base_spells`
  - Body keys (live captured):
    - `name`, `slug`, `description`, `image`
    - `level`, `range`
    - flags: `is_public`, `is_discoverable`, `is_attack`, `roll_attack`
    - save-related: `saving_throw_stat`,
      `saving_throw_success_damage_adjustment`, `saving_throw_fail_damage_adjustment`
    - `author_id`

Update/edit (from the spell details modal -> `Edit` -> `Submit`):
- `PATCH /rest/v1/base_spells`
  - Body keys (live captured): (matches create surface)
    - `name`, `slug`, `description`, `image`
    - `level`, `range`
    - flags: `is_public`, `is_discoverable`, `is_attack`, `roll_attack`
    - save-related: `saving_throw_stat`,
      `saving_throw_success_damage_adjustment`, `saving_throw_fail_damage_adjustment`
    - `author_id`

#### A.5.5) Races (LIVE)
- `POST /rest/v1/base_races`
  - Body keys (live captured): `name`, `description`, `image`, `is_public`, `is_discoverable`, `author_id`

#### A.5.6) Classes (LIVE)
- `POST /rest/v1/base_classes`
  - Body keys (live captured):
    - `name`, `description`, `image`
    - `hit_die`
    - flags: `is_public`, `is_discoverable`, `is_spellcaster`
    - spellcasting: `spell_casting_stat`, `spell_casting_type`, `spell_preparation_type`
    - progression arrays/fields:
      `cantrips_known_by_level`, `spells_known_by_level`,
      `spells_prepared_level_percentage_bonus`, `spells_prepared_modifier_bonus`,
      `choose_subclass_at_level`
    - `author_id`
- `POST /rest/v1/base_class_spells` (JSON array)

#### A.5.7) Factions (LIVE)
- `POST /rest/v1/base_factions`
  - Body keys (live captured): `name`, `description`, `color`, `image`, `is_public`, `is_discoverable`, `author_id`

#### A.5.8) Feats (LIVE)
- `POST /rest/v1/base_feats`
  - Body keys (live captured): `name`, `description`, `category`, `min_level`, `asi_points`, `image`, `is_public`, `is_discoverable`, `author_id`

### A.3) Realtime broadcast (LIVE)
- `POST /realtime/v1/api/broadcast` (observed 202)

### A.3b) Encounter auxiliary writes (LIVE)
Observed during encounter `Attack -> target select -> Submit Actions`:
- `POST /rest/v1/events_character_mentions` (`201`)
- `POST /rest/v1/events_roll` (`201`)

Notes:
- These writes appear in the same cycle as `POST /rest/v1/events` and `POST /api/encounter-gm-response`.
- We still have no live capture for dedicated `POST /api/handle-player-attack-roll`.

## B) `server.fables.gg` (Game logic API)

All endpoints here are called as:
- `POST https://server.fables.gg/api/<name>`
- with `Authorization: Bearer <supabase_access_token>`

### B.1) `POST /api/gm-response` (LIVE)
Triggered by:
- Sending a player message in `/play`.

Body keys (live captured):
- `requestId`: string (uuid)
- `campaignId`: string (uuid)
- `isMultiplayer`: boolean

Correlations:
- `requestId` == `request_id` inserted into `api.fables.gg/rest/v1/events`.

### B.1b) `POST /api/encounter-gm-response` (LIVE)
Triggered by:
- Resolving a player action inside an encounter context (turn-based UI).
  - Includes encounter `More actions -> Attack -> Submit Actions` (see notes).

Body keys (live captured):
- `requestId`: string (uuid)
- `campaignId`: string (uuid)
- `isMultiplayer`: boolean

Observed status behavior (LIVE, 2026-02-17):
- Retry path can return transient `524`, then succeed on immediate retry (`200`).

### B.2) `POST /api/start-encounter-flow` (LIVE)
Triggered by:
- Rolling initiative / entering encounter setup in the UI.

Body keys (live captured):
- `campaignId`: string (uuid)
- `requestId`: string (uuid)
- `eventChoiceRollId`: string | number (id-like; exact type not enforced here)
- `isMultiplayer`: boolean

### B.2b) `POST /api/end-player-encounter-turn` (LIVE)
Triggered by:
- Clicking "End <player>'s Turn" in the encounter UI.

Body keys (live captured):
- `requestId`: string (uuid)
- `campaignId`: string (uuid)
- `entityId`: string | number (id-like)
- `currentTurnEntityId`: string | number (id-like)

### B.2c) `POST /api/run-encounter-npc-turn` (LIVE)
Triggered by:
- Clicking "Run <npc>'s Turn" in the encounter UI.

Body keys (live captured):
- `requestId`: string (uuid)
- `campaignId`: string (uuid)
- `isMultiplayer`: boolean
- `currentTurnEntityId`: string | number (id-like)

### B.5) `POST /api/generate-custom-image` (LIVE)
Triggered by:
- Workshop entity creation flows that open the "Generate Image" dialog (observed under Workshop -> Characters -> Create Character -> image picker -> Generate -> "Generate (Free)").

Body keys (live captured):
- `requestId`
- `imageType`
- `model`
- `numInferenceSteps`
- `artStyle`
- `theme`
- `additionalInstructions`
- `includedFields`

### B.6) `POST /api/image-studio` (LIVE)
Triggered by:
- Image Studio -> `Create` -> "Generate Image (Free)" (text-to-image flow).

Body keys (live captured):
- `requestId`
- `mode`
- `model`
- `prompt`
- `sizeId`

Observed variants:
- Image Studio -> `Edit` -> "Transform Image (10 credits)" calls the same endpoint with an additional key:
  - `sourceImageUrls` (array)
- Image Studio -> `Combine` -> "Combine Images (10 credits)" also calls the same endpoint and includes:
  - `sourceImageUrls` (array)

### B.7) `POST /api/background-removal` (LIVE)
Triggered by:
- Image Studio -> `Remove BG` -> "Remove Background (1 credits)".

Body keys (live captured):
- `requestId`
- `imageUrl`

### B.3) Additional endpoints referenced in frontend (CHUNK)
Not live-captured yet (expected in encounter/turn-based flows):
- `gm-encounter-response`
- `run-npc-turn`
- `run-encounter-npc-turn`
- `handle-player-attack-roll`
- `end-player-encounter-turn`
- `end-encounter`
- `update-memories`
- `roll-credits`

### B.4) `POST /api/v2/*` streaming routes (CHUNK)
Source:
- `output/playwright/chunks/play_page-83727c7a07b41fef.js`

Observed route selection (chunk-derived):
- If campaign has an active encounter: `POST https://server.fables.gg/api/v2/encounter-gm-response`
- Else: `POST https://server.fables.gg/api/v2/gm-response`

Observed request body (chunk-derived, minimal):
- `campaignId`
- `requestId`

#### B.3a) `POST /api/handle-player-attack-roll` (CHUNK)
Source:
- `output/playwright/chunks/38143-c7808771528f2ad9.js` (frontend endpoint schema map)

Observed request schema (chunk-derived):
- `requestId`: string (uuid-ish, optional)
- `campaignId`: string (uuid)
- `endTurn`: boolean (optional)
- `attacks`: array (item schema not expanded yet)
- `message`: string (optional)
- `isMultiplayer`: boolean (optional)
- `currentTurnEntityId`: number | null (optional)

Observed response schema (chunk-derived):
- `message`: literal `"Attack Handled"`

## C) `play.fables.gg/api/*` (Next.js app routes)

Observed behavior (unauthenticated probes):
- Many routes allow `OPTIONS, POST`.
- Example: `POST /api/create-portal-session`:
  - unauthenticated: `401` with "Not logged in" semantics
  - authenticated: `200` and returns a Stripe billing portal URL (not recorded)

### C.1) `POST /api/create-campaign` (LIVE)
Triggered by:
- `https://play.fables.gg/create-campaign` flow:
  - select a template world ("Play" on a featured world)
  - confirm with "Start Campaign"

Body keys (live captured):
- `templateWorldId`
- `campaignName`
- `requestId`

Notes:
- This endpoint was also present in chunk-derived schemas; live capture confirmed the same top-level keys.

### C.1b) `POST /api/join-campaign` (LIVE)
Triggered by:
- Opening a valid invite URL (`/<campaignId>/join?invite=...`) as a non-member, then clicking `Join Campaign`.

Body keys (live captured):
- `campaignId`
- `inviteCode`
- `requestId`

Notes:
- Client-side navigation after this call goes to `/<campaignId>/lobby/character-select`.
- In this capture we did not observe a browser-visible direct insert to `rest/v1/campaigns_profiles`; membership assignment appears encapsulated behind this API route.
 - Reconfirmed in 2026-02-17 capture from host-generated `Invite a Friend` link in `/play` party panel.

Other chunk-discovered request shapes (not recorded here with secrets):
- `POST /api/checkout`: `priceLookupKey`, `userId`, `redirectUrl`, attribution fields
- `POST /api/checkout-credits`: `priceLookupKey`, `userId`, `redirectUrl`

### C.2) `POST /api/checkout-credits` (LIVE)
Triggered by:
- Credits modal (opened from the "Credit X" badge in Image Studio) -> selecting a credit pack (example: "500 credits $4.99").
- `https://play.fables.gg/account` -> `Credits` section -> selecting a credit pack (example: "500 credits $4.99").

Body keys (live captured):
- `priceLookupKey`
- `userId`
- `redirectUrl`

Observed behavior:
- Response `200` then redirect to Stripe hosted checkout URL (`checkout.stripe.com`).

### C.3) `POST /api/checkout` (LIVE)
Triggered by:
- Visiting `https://play.fables.gg/pricing` while authenticated and clicking a subscribe/upgrade CTA (passive capture; payment not completed).

Body keys (live captured):
- `priceLookupKey`
- `userId`
- `redirectUrl`
- attribution-ish fields:
  - `lastTouchReferrerId`
  - `lastTouchReferrerUrl`
  - `lastTouchTimestamp`

### C.4) `POST /api/create-portal-session` (LIVE)
Purpose:
- Create a Stripe billing portal session for the current authenticated user (manage subscription, invoices, etc.).

Notes / guardrails:
- The response includes a Stripe portal `url` (sensitive); we do not record it and we do not follow it during passive RE.

Observed request shape (live captured):
- body: `{}` (empty JSON object)

### A.4q) Quest set-scene write orchestration (LIVE, log-backed)
Source:
- `.playwright-cli/network-2026-02-16T11-49-07-381Z.log` (captured earlier; replay-analyzed on 2026-02-16).

Observed save pattern for quest step/path scene setup (repeats in bursts):
1. `PATCH /rest/v1/template_quest_steps?id=eq.<quest_step_id>&template_world_id=eq.<world_id>&select=*` -> `200`
2. `DELETE /rest/v1/template_quest_step_set_scene_{characters|monsters|items|pois}?quest_step_id=eq.<quest_step_id>&template_world_id=eq.<world_id>` -> `204`
3. `PATCH /rest/v1/template_quest_paths?id=eq.<path_id>&template_world_id=eq.<world_id>&select=*` -> `200`
4. `DELETE /rest/v1/template_quest_step_set_scene_{characters|monsters|items|pois}?quest_step_id=eq.<quest_step_id>&template_world_id=eq.<world_id>&path_id=eq.<path_id>` -> `204`
5. Follow-up `POST` attempts for set-scene rows (status varies by entity type)

Observed POST endpoints + key-shapes (from `columns=` query):
- `POST /rest/v1/template_quest_step_set_scene_characters?...` -> observed `400`
  - keys: `quest_step_id,character_id,poi_map_x,poi_map_y,point_of_interest_id,trigger,template_world_id,path_id`
- `POST /rest/v1/template_quest_step_set_scene_monsters?...` -> observed `400`
  - keys: `quest_step_id,monster_id,poi_map_x,poi_map_y,quantity,point_of_interest_id,trigger,template_world_id,path_id`
- `POST /rest/v1/template_quest_step_set_scene_items?...` -> observed `400`
  - keys: `quest_step_id,item_id,poi_map_x,poi_map_y,quantity,point_of_interest_id,trigger,template_world_id,path_id`
- `POST /rest/v1/template_quest_step_set_scene_pois?...` -> observed `201`
  - keys: `quest_step_id,name,description,appearance,map_image,image,trigger,template_world_id,path_id`

Evidence lines (same log):
- step/path patch + cleanup deletes: around lines `113-122`, `125-134`, `162-171`
- characters POST 400: lines `123`, `135`, `147`
- monsters POST 400: lines `148`, `172`, `184`
- items POST 400: line `209`
- pois POST 201: lines `83`, `124`, `136`, `149`, `173`, `185`, `210`

### A.4.x) Quest set-scene inserts: error causes + 201 recipe (LIVE, 2026-02-16)
For `template_quest_step_set_scene_{characters,monsters,items}` POST writes, we confirmed these constraints in live requests:

- Endpoint family:
  - `POST /rest/v1/template_quest_step_set_scene_characters`
  - `POST /rest/v1/template_quest_step_set_scene_monsters`
  - `POST /rest/v1/template_quest_step_set_scene_items`

- Confirmed failure modes:
  - `point_of_interest_id: ""` -> `400` (`22P02 invalid input syntax for type uuid: ""`).
  - `trigger: "completion"` (string) -> `400` (`22P02 ... type smallint`).
  - `poi_map_x: null` and/or `poi_map_y: null` -> `400` (`23502 null value ... violates not-null constraint`).

- Confirmed successful minimal variant (`201` for all 3 tables):
  - `template_world_id`: uuid
  - `quest_step_id`: int
  - `path_id`: int
  - `trigger`: smallint (observed `0`)
  - `point_of_interest_id`: `null`
  - `poi_map_x`: number (observed `0`)
  - `poi_map_y`: number (observed `0`)

Interpretation:
- Optional UUID fields must be sent as `null` (not empty string).
- `trigger` must be numeric/smallint in this write path.
- XY coordinates are required for character/monster/item set-scene rows in this schema path.

### A.4.y) Quest set-scene UI save with placed character (LIVE, 2026-02-17)

Artifact:
- `.playwright-cli/network-2026-02-17T10-18-07-069Z.log`

State before save (UI snapshot-backed):
- Completion Scene Setup ON
- `1 character, 0 monsters, 0 items placed in this scene`

Observed write sequence:
1. `PATCH /rest/v1/template_quest_steps` -> `200`
2. `DELETE /rest/v1/template_quest_step_set_scene_{characters,monsters,items,pois}` -> `204`
3. `PATCH /rest/v1/template_quest_paths` -> `200`
4. `DELETE /rest/v1/template_quest_step_set_scene_{characters,monsters,items,pois}` with `path_id` -> `204`
5. `POST /rest/v1/template_quest_step_set_scene_characters` -> `400`
6. `POST /rest/v1/template_quest_step_set_scene_pois` -> `201`

Related console evidence:
- `.playwright-cli/console-2026-02-17T09-25-00-867Z.log` contains:
  - `Supabase PostgrestError 22P02: invalid input syntax for type uuid: ""`
  - context: `QuestStepNodeFormSheet`

Interpretation:
- UI path does trigger character set-scene POST, but serialization still includes an empty-string UUID in this flow.

### A.4.z) Quest create/update write capture on authc world (LIVE, 2026-02-18)
World:
- `019c6ca7-86dd-74cc-855f-8d13c0b45442`

Quest create:
- `POST /rest/v1/template_quests?select=id,title,description,gm_hook_instructions` => `201`

Quest update:
- `PATCH /rest/v1/template_quests?id=eq.019c710d-795e-7508-88d4-dbae6d531c88` => `200`
  - body observed (minimal tested):
    - `title`
  - response:
    - updated row returned (includes `id`, `template_world_id`, `author_id`, `title`, ...)

### C.5) `POST /api/create-campaign` (LIVE)
Triggered by:
- `https://play.fables.gg/create-campaign` on `authc` session.
- Selecting a world and confirming `Start Campaign`.

Body keys (live captured):
- `templateWorldId`
- `campaignName`
- `requestId`

Observed behavior:
- Response `200`.
- Redirect to `/<campaign_id>/lobby/character-select`.

Artifact:
- `.playwright-cli/network-2026-02-17T15-13-18-727Z.log`

Notes:
- This is a Next.js backend route (`play.fables.gg/api/*`) that encapsulates underlying membership/campaign inserts.
- In this capture, only endpoint-level confirmation was available (request body key-shape not extracted).

### B.6) `POST /api/join-campaign` recapture (LIVE, 2026-02-17)
Triggered by:
- Open invite link as non-member in `authp`:
  - `/<campaign_id>/join?invite=<code>&ref=<code>`
- Click `Join Campaign`.

Observed behavior:
- Response `200`.
- Redirect to `/<campaign_id>/lobby/character-select`.

Artifact:
- `.playwright-cli/network-2026-02-17T15-43-32-649Z.log`

### B.7) `POST /rest/v1/rpc/select_campaign_character` key-shape (LIVE, 2026-02-17)
Triggered by:
- `/<campaign_id>/lobby/character-select` -> open character modal -> `Select`.

Body keys (live captured):
- `p_profile_id`
- `p_character_id`
- `p_campaign_id`

Capture method:
- `page.waitForRequest(...)` on matching RPC request; parsed with `request.postDataJSON()` and emitted as key list only.

### D.4) Encounter submit chain reconfirmed (LIVE, 2026-02-17)
In active encounter UI (`Waiting on Dallis Quin's Turn`), manual interaction produced:
1. `POST /rest/v1/events` -> `201`
2. `POST /api/encounter-gm-response` -> `200`
3. Realtime broadcasts (`/realtime/v1/api/broadcast`) -> `202`

Artifacts:
- `.playwright-cli/network-2026-02-17T15-23-30-858Z.log`
- `.playwright-cli/network-2026-02-17T15-34-38-399Z.log`

Not observed in this run:
- `POST /api/handle-player-attack-roll`
- `POST /api/end-player-encounter-turn`
- `POST /api/run-encounter-npc-turn`

### A.1c) Encounter roll-choice submit chain (LIVE, 2026-02-17)
Trigger:
- In encounter chat, click roll-choice button (`D20 Roll 2D4`) after critical-hit prompt.

Observed writes:
- `POST /rest/v1/events` => `201`
- `POST /rest/v1/events_roll` => `201`
- `PATCH /rest/v1/events_choices_rolls?id=eq.<id>` => `204`
- `POST https://server.fables.gg/api/encounter-gm-response` => `200`

Notes:
- This is a strong live candidate path for "attack-roll" UX, but still does not call `/api/handle-player-attack-roll` in our captures.
- In the same flow family, `encounter-gm-response` may transiently return `524` before success on immediate retry.

Artifacts:
- `.playwright-cli/network-2026-02-17T19-48-37-856Z.log`
- `.playwright-cli/network-2026-02-17T20-03-09-115Z.log`

### A.2g) Encounter UI mode toggle write (LIVE, 2026-02-17)
Trigger:
- Open `GM Continue Mode` combobox in `/play` and switch between `Manual` / `Continue`.

Observed write:
- `PATCH /rest/v1/campaigns?id=eq.<campaign_uuid>` => `204`

Observed option labels (sanitized):
- `Continue` (`GM automatically continues after player messages`)
- `Manual` (`GM waits for you to trigger continuation`)

Artifact:
- `.playwright-cli/page-2026-02-17T20-00-59-007Z.yml`
- `.playwright-cli/network-2026-02-17T20-03-09-115Z.log`

## Encounter loop - newly verified (2026-02-17)

- `POST /api/end-player-encounter-turn` (host/player turn end)
  - Host: `server.fables.gg`
  - Status: `200` (confirmed in multiple captures)
- `POST /api/run-encounter-npc-turn` (NPC turn progression)
  - Host: `server.fables.gg`
  - Status: `200` (confirmed)
- `POST /rest/v1/events_roll?select=*` (roll result write)
  - Host: `api.fables.gg`
  - Status: `201` (confirmed in `Roll Attack -> D20 Roll` path)
- `POST /api/handle-player-attack-roll`
  - Not observed in latest live flows; treat as deprecated/renamed until proven otherwise.
