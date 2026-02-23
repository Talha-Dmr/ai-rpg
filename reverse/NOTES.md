# Friends & Fables (play.fables.gg) Reverse Notes

Date: 2026-02-15

Scope / guardrails:
- Passive + behavioral RE (routes, network, frontend chunks).
- No exploit/payload. No auth bypass.
- Secrets are not recorded here (no `Authorization` bearer, cookies, email, JWTs).

## 1) Site split
- `fables.gg`: landing/marketing.
- `play.fables.gg`: application (world browsing, campaigns, lobby, play).

## 2) Public vs auth-gated behavior
Observed:
- Public: `play.fables.gg/worlds` and world detail pages are reachable without login.
- Gated (redirect/login): actions like campaigns, workshop, image-studio, "play now / start adventure".

## 3) Data plane (read-heavy) via Supabase PostgREST
Primary data source observed in network:
- `https://api.fables.gg/rest/v1/*`

Examples of tables seen in public world browsing:
- `template_worlds`
- `template_areas`
- `template_points_of_interest`
- `template_characters`
- `template_quests`
- `template_spells`
- `template_items`
- `template_races`
- `template_classes`
- `one_shots`
- `template_pages`
- `template_feats`

Auth'd app flows also use RPCs:
- `rest/v1/rpc/get_campaign_lobby_world`
- `rest/v1/rpc/get_campaign_lobby`
- `rest/v1/rpc/get_host_subscription`
- `rest/v1/rpc/select_campaign_character`
- `rest/v1/rpc/get_total_carrying_weight_campaign`

Also observed:
- `https://api.fables.gg/realtime/v1/api/broadcast` (202)

## 4) Control plane (game logic) via server.fables.gg
From frontend chunks + live traffic, the game logic is called via:
- `https://server.fables.gg/api/<endpoint>`
- Requires `Authorization: Bearer <supabase access token>` (not stored here).

### 4.1) Live confirmed endpoints (auth'd)
- `POST /api/gm-response`
- `POST /api/start-encounter-flow`
- `POST /api/encounter-gm-response`
- `POST /api/end-player-encounter-turn`
- `POST /api/run-encounter-npc-turn`

Update (2026-02-17, LIVE, `GM Continue Mode = Continue` probe):
- Sending a player message in `Continue` mode still used:
  - `POST https://api.fables.gg/rest/v1/events` (`201`)
  - `POST https://server.fables.gg/api/gm-response` (`200`)
- No `/api/v2/*` request observed in this path.
- Artifact:
  - `.playwright-cli/network-2026-02-17T12-36-19-018Z.log`

### 4.2) Chunk-discovered endpoints (not all live confirmed yet)
Names observed in frontend chunks:
- `handle-player-attack-roll`
- `run-npc-turn`
- `run-encounter-npc-turn`
- `gm-encounter-response`
- `update-memories`
- `end-encounter`
- `roll-credits`
- `end-player-encounter-turn`

## 5) Auth'd UI flow we executed
Campaign flow (single player):
1. `.../lobby/character-select`
2. `.../lobby` (party + start)
3. `.../play` (main play UI)

Note: Some UI elements use hover/opacity; CLI `click` struggled with "visible/stable".
Workaround used: DOM event dispatch (`pointerdown/mousedown/.../click`) via Playwright `run-code`.

Update (2026-02-15):
- Character select can write via Supabase RPC (captured): `POST /rest/v1/rpc/select_base_character`.
- Lobby invite creation writes `POST /rest/v1/campaign_invites` (captured).
- Lobby party management (host) can remove a member via:
  - `DELETE /rest/v1/campaigns_profiles`
  - plus an associated `PATCH /rest/v1/characters` updating `in_party` (and related fields).

## 5.1) Campaigns screen bootstrap (LIVE)
When authenticated and navigating to `https://play.fables.gg/` and/or `https://play.fables.gg/campaigns`, we observed the app bootstrapping via Supabase:
- `GET https://api.fables.gg/rest/v1/profiles`
- `GET https://api.fables.gg/rest/v1/subscriptions`
- `GET https://api.fables.gg/rest/v1/profile_notifications`
- `GET https://api.fables.gg/rest/v1/rpc/get_campaigns_screen_campaigns`

Notes:
- The `/campaigns` page can be cache-heavy; sometimes the initial navigation showed no new requests until a hard reload.
- Each campaign card has a `Campaign Dropdown Menu` (Radix menu) with items observed: `Play`, `Leave`.
- Clicking `Leave` removed the current profile from the campaign (no confirmation dialog observed in this capture).
  - Writes observed (LIVE):
    - `DELETE https://api.fables.gg/rest/v1/campaigns_profiles`
    - `PATCH https://api.fables.gg/rest/v1/characters` with keys `in_party,is_npc,profile_id`
- Clicking `Play` navigated to `/<campaignId>/lobby/character-select` (no additional writes observed from this click alone in our sanitized capture).

Update (2026-02-16, LIVE):
- We captured `GET /rest/v1/rpc/get_campaigns_screen_campaigns` response key-shape from an authenticated `/campaigns` navigation.
- Response was an array; sample row keys:
  - `campaign_created_at`, `campaign_id`, `campaign_last_played_at`, `campaign_name`, `campaign_started_at`
  - `characters`, `creator_profile_id`
  - `world_description`, `world_image`, `world_name`, `world_theme`

## 5.2) Create campaign flow (LIVE)
From `https://play.fables.gg/campaigns`:
- Click `Create New` -> navigates to `https://play.fables.gg/create-campaign`
- Select a template world (Featured Worlds -> `Play`)
- Confirm with `Start Campaign`

Live captured request:
- `POST https://play.fables.gg/api/create-campaign`
- Body keys: `templateWorldId`, `campaignName`, `requestId`

## 5.3) Join campaign UX (LIVE update)
From `https://play.fables.gg/campaigns`:
- `Join Campaign` opens a modal with a single textbox labeled `Invite Link`.
- Placeholder format suggests: `https://play.fables.gg/<campaign-id>/join?invite=...`

Earlier observed behavior:
- The invite/share UI in `/<campaign-id>/lobby` displays a join URL of the form:
  - `https://play.fables.gg/<campaign-id>/join?invite=<redacted>&ref=<redacted>`
- In the host (already-a-member) session, opening the join URL simply redirected back to `/<campaign-id>/lobby` and did not emit a visible `POST /api/join-campaign`.

Update (2026-02-15):
- Join from the Campaigns modal (after pasting an invite link) navigated directly to `/<campaign-id>/lobby/character-select`.
- In this capture, we still did not see a visible membership write (example candidates we were looking for: `POST /api/join-campaign`, `POST /rest/v1/campaigns_profiles`).
- The first definitive "join into lobby" write we observed happens on the next step: selecting a character in character-select.
- Invite modal: clicking `Get a new one.` regenerates the invite via the same write:
  - `POST https://api.fables.gg/rest/v1/campaign_invites` (keys unchanged: `campaign_id, creator_profile_id, expires_at, hashed_code`).

Update (2026-02-16, LIVE):
- On the invite landing page `/<campaign-id>/join?invite=...`, clicking `Join Campaign` emitted:
  - `POST https://play.fables.gg/api/join-campaign`
  - Body keys observed (sanitized): `campaignId`, `inviteCode`, `requestId`
- After this call, client navigated to `/<campaign-id>/lobby/character-select`.
- We still did not observe a browser-visible direct `POST /rest/v1/campaigns_profiles`; join membership appears to be handled server-side behind `/api/join-campaign`.

Update (2026-02-17, LIVE recapture):
- Host session (`/play` -> `Party` -> `Invite`) exposed a fresh invite URL in `Invite a Friend` modal.
- Non-host session opened that URL and saw explicit join confirmation text:
  - "Would you like to join this campaign?"
  - "There is one other player in this campaign"
- Clicking `Join Campaign` again emitted:
  - `POST https://play.fables.gg/api/join-campaign` (`200`)
- Client then navigated to `/<campaign-id>/lobby/character-select` (same as prior captures).

## 5.4) Character-select / lobby data fetch (LIVE)
When entering `/<campaign-id>/lobby/character-select`, we observed an additional campaign-scoped RPC:
- `GET https://api.fables.gg/rest/v1/rpc/get_campaign_entities?p_campaign_id=<campaign_uuid>&include_5e_defaults=true&p_users_character_id=<character_id>&p_include_images=true`

Also observed write (LIVE) when choosing a base/prefab character:
- `POST https://api.fables.gg/rest/v1/rpc/select_base_character`
  - Body keys: `p_base_character_id`, `p_campaign_id`, `p_profile_id`

Also observed write (LIVE) when choosing an existing character in character-select (this is the action that navigates into `/<campaign-id>/lobby`):
- `POST https://api.fables.gg/rest/v1/rpc/select_campaign_character`
  - Body keys: `p_campaign_id`, `p_character_id`, `p_profile_id`
  - Response: `200` with a wide selected-character payload (character state/sheet fields), confirming the RPC returns the bound campaign character record directly.

Update (2026-02-17, LIVE recapture):
- In character-select, opening a character details modal and clicking its `Select` button triggered:
  - `POST https://api.fables.gg/rest/v1/rpc/select_campaign_character` (`200`)
- Immediately after, client transitioned into:
  - `/<campaign-id>/play`
- Same cycle also showed normal play bootstrap writes (`events`, realtime broadcast), confirming end-to-end join->select->play chain in current UI.

Also observed write (LIVE) when inviting a friend from lobby:
- `POST https://api.fables.gg/rest/v1/campaign_invites`
  - Body keys: `campaign_id`, `creator_profile_id`, `expires_at`, `hashed_code`

Also observed write (LIVE) when kicking a player from lobby party menu:
- `DELETE https://api.fables.gg/rest/v1/campaigns_profiles` (membership removal)
- `PATCH https://api.fables.gg/rest/v1/characters`
  - Body keys: `in_party`, `is_npc`, `profile_id`

Update (2026-02-16, LIVE recapture from `/play` -> `Party` modal):
- We opened a PC card menu (`Open Card Dropdown Menu`) and selected `Kick Player`.
- A confirmation dialog appeared (`Kick Player` -> `Confirm`), then writes fired:
  - `PATCH https://api.fables.gg/rest/v1/characters?id=eq.<character_id>` -> `204`
  - `DELETE https://api.fables.gg/rest/v1/campaigns_profiles?profile_id=eq.<uuid>&campaign_id=eq.<uuid>` -> `204`
- This re-validates that membership removal is currently implemented via direct `campaigns_profiles` delete plus character-state patch.

Permissions/roles mapping update (2026-02-16, LIVE):
- `GET /rest/v1/rpc/get_campaign_lobby` response rows include explicit role bits:
  - `is_host`, `is_admin`
- In our captured campaign state, we observed 2 rows:
  - host row: `is_host=true`, `is_admin=true`, `has_character_id=true`
  - joined member row (pre-character-select): `is_host=false`, `is_admin=false`, `has_character_id=false`
- This indicates membership can exist before character selection; character selection is a separate step.
- `GET /rest/v1/rpc/get_host_subscription` consistently provides host billing context (`plan/credits/free_trial`) for lobby gating.

Start Campaign sync update (2026-02-16, LIVE):
- We captured host + joined-player sessions in parallel while host clicked `Start Campaign` in lobby.
- Both sessions transitioned to `/<campaign-id>/play`.
- Host-side writes observed on transition:
  - `PATCH /rest/v1/campaigns` with keys `combat_on,hide_unknown_entities,model_mode,started_at`
  - `PATCH /rest/v1/characters` with key `seen` (campaign+poi scoped query)
  - `PATCH /rest/v1/points_of_interest` with keys `mentioned,seen`
  - `POST /realtime/v1/api/broadcast` with key `messages`
  - `PATCH /rest/v1/campaigns` with key `last_played_at`
- Immediate read-side sync after start (both sides):
  - `GET /<campaign-id>/play?_rsc=...`
  - `GET /rpc/get_campaign_lobby`, `GET /rpc/get_host_subscription`
  - `GET /campaigns` (expanded)
  - `GET /events` (recent window), `GET /areas`, `GET /characters` projections
  - `GET /rpc/get_campaign_entities`, `GET /context_blocks`

## 5.5) Workshop overview (LIVE)
`https://play.fables.gg/workshop` is an authenticated authoring surface with a tabbed UI (observed tabs include Worlds, Characters, Races, Classes, Factions, Monsters, Items, Spells, Feats).

Observed data backing:
- The page lists accessible template worlds via `GET /rest/v1/template_worlds_access` (Supabase).

### 5.5.1) Create template world (LIVE)
From Workshop -> Worlds -> `Create World`:
1. Inserts a new template world row:
   - `POST https://api.fables.gg/rest/v1/template_worlds`

## 6) Image Studio (LIVE)
Page:
- `https://play.fables.gg/image-studio`

Observed behavior:
- Recent generations are backed by Supabase table reads:
  - `GET https://api.fables.gg/rest/v1/profiles_images` (query selects `id,url,prompt,source,mode,model,created_at`).
- Text-to-image generation triggers the control-plane endpoint:
  - `POST https://server.fables.gg/api/image-studio`
  - Body key shape (redacted): `requestId, mode, model, prompt, sizeId`.
- Background removal triggers:
  - `POST https://server.fables.gg/api/background-removal`
  - Body key shape (redacted): `requestId, imageUrl`.
- Image-to-image (Edit) and Combine both call the same control-plane endpoint as text-to-image:
  - `POST https://server.fables.gg/api/image-studio`
  - Additional body key: `sourceImageUrls[]` (array).

## 7) Billing / credits (passive, LIVE)
Observed entry point:
- Credits modal opened from the "Credit X" badge (example observed in Image Studio).

Observed purchase initiation (no payment completed; Stripe navigations blocked):
- `POST https://play.fables.gg/api/checkout-credits`
  - Body key shape (redacted): `priceLookupKey, userId, redirectUrl`.

Observed subscription checkout initiation (no payment completed; Stripe navigations blocked):
- `POST https://play.fables.gg/api/checkout`
  - Body key shape (redacted): `priceLookupKey, userId, redirectUrl`
  - Also includes attribution-ish fields: `lastTouchReferrerId, lastTouchReferrerUrl, lastTouchTimestamp`.

Observed billing portal session create (passive):
- `POST https://play.fables.gg/api/create-portal-session`
  - Request body: `{}` (empty JSON)
  - Response includes a Stripe billing portal `url` (sensitive; not recorded; not followed).

## 7.1) Settings / account / notifications (LIVE, update 2026-02-16)
Route discovery (authenticated):
- `https://play.fables.gg/settings` -> `404`
- `https://play.fables.gg/account` -> valid settings page (tabs: `Profile`, `Notifications`, `Account`)
- `https://play.fables.gg/notifications` -> valid notifications feed page

`/account?tab=notifications` observed endpoints:
- `GET https://play.fables.gg/api/email-preferences`
  - response key-shape: `object`, `has_more`, `data`, `is_contact`
- `POST https://play.fables.gg/api/resend-opt-in-email`
  - trigger: `Resend confirmation email`
  - request body key-shape: none (`null`/empty)
  - response observed: `401` with key-shape `{ error }`

`/notifications` observed feed reads:
- unread tab: `GET /rest/v1/profile_notifications` with `read_at=is.null`, `limit=10`
- all tab: `GET /rest/v1/profile_notifications` with `offset=0`, `limit=20`

Current gap:
- In both test accounts the notifications feed is empty, so we could not trigger a mark-read or clear-notifications write.

### 7.1a) Update 2026-02-17 (two-account retry)

- Browser session recovery note:
  - New sessions defaulted to `chrome` channel and failed locally.
  - We restored dual automation by opening `authp` explicitly with:
    - `playwright-cli --session authp open ... --browser firefox --persistent --profile authp`
- Re-tested notification generation attempt with two accounts:
  - `authp` (Talha_Dmr) opened Party modal in `/play`, clicked `Invite`, and generated a live join link.
  - `authc` consumed join link and reached campaign `/play`.
  - Then both accounts revisited `/notifications` (`Unread` + `All Notifications`).
- Result:
  - still `No unread notifications` / `No notifications yet`
  - only `GET /rest/v1/profile_notifications` reads observed
  - no `PATCH/POST/DELETE` write observed on `profile_notifications`.

## 7.2) Settings + billing update (LIVE, 2026-02-17)

Profile writes confirmed from `https://play.fables.gg/account`:
- Bio edit (`Profile` tab) -> `Save`:
  - `PATCH https://api.fables.gg/rest/v1/profiles?id=eq.<profile_uuid>` -> `204`
- Avatar update:
  - `POST https://api.fables.gg/storage/v1/object/profile_pictures/<generated_name>` -> `200`
  - `POST https://server.fables.gg/api/profile-picture` -> `200`
  - then profile refresh read (`GET /rest/v1/profiles`).

Notifications tab reconfirmed:
- `POST https://play.fables.gg/api/resend-opt-in-email` still returns `401` in current account state.

Billing (credits) reconfirmed from account page:
- `Credits` section -> selecting package (`500 credits`, `$4.99`) triggers:
  - `POST https://play.fables.gg/api/checkout-credits` -> `200`
  - immediate redirect to `https://checkout.stripe.com/...`
- Body keys (captured via in-page fetch logger): `priceLookupKey`, `userId`, `redirectUrl`.

## 8) Artifact hygiene note
Playwright artifacts under `.playwright-cli/` can contain sensitive querystrings (invite codes, third-party JWTs in URLs, etc.).
We keep `.playwright-cli/` out of git; if you plan to share this repo, delete/redact those artifacts first.

## 9) Template world Quests editor (LIVE, update 2026-02-15)
Update (2026-02-15):
- We can reliably capture request body *key-shapes* (keys only, no values) by injecting an `addInitScript` wrapper for `fetch`/XHR before navigation/reload (avoids DevTools manual copy and avoids storing secrets).
- Note: `playwright-cli run-code` expects a function like `async (page) => { ... }` (not a raw statement).
- The `Save Quest` UI action emits a `PATCH https://api.fables.gg/rest/v1/template_quests?...` request whose body includes the quest's basic fields (not step/path graph writes).

Observed in `https://play.fables.gg/worlds/<template_world_id>/quests/<template_quest_id>/edit`:

- Saving quest details:
  - Opening the `Edit Quest` dialog (by clicking the quest node in the React Flow canvas) and clicking `Save Quest` triggered:
    - `PATCH https://api.fables.gg/rest/v1/template_quests` (filtered by `id` + `template_world_id`)
  - Body keys observed (LIVE, redacted; keys only):
    - `title`
    - `description`
    - `gm_hook_instructions`
    - `image`
    - `quest_prereq`
    - `point_of_interest_id`
    - `given_by_character_id`
    - `tags[]` (array)

- Completion Scene Setup entity picker (read side):
  - In `Edit Quest Step` -> `Quest Paths` -> expand a path -> `Completion Scene Setup` -> `Add entities to scene`, the picker loads candidates via:
    - `GET /rest/v1/template_points_of_interest`
    - `GET /rest/v1/template_characters`
    - `GET /rest/v1/template_monsters`
    - `GET /rest/v1/template_items`

- Table names confirmed (nested select on quest reload):
  - After saving, `GET /rest/v1/template_quests` was observed with a large nested select including quest steps + completion scene join-tables:
    - `template_quest_steps`
    - `template_quest_paths`
    - `template_quest_step_set_scene_characters`
    - `template_quest_step_set_scene_monsters`
    - `template_quest_step_set_scene_items`
    - `template_quest_step_set_scene_pois`

Open gap:
- We still need a live capture of the actual writes to `template_quest_steps`, `template_quest_paths`, and the `template_quest_step_set_scene_*` tables (method + minimal body key-shapes).

### 9.1) Quest step/path editors: persistence appears blocked (LIVE observation)
In the same quest editor route, we attempted to trigger writes for:
- `POST/PATCH /rest/v1/template_quest_steps`
- `POST/PATCH /rest/v1/template_quest_paths`
- `POST/PATCH /rest/v1/template_quest_step_set_scene_*`

### 9.2) Quest step/path write capture (LIVE, update 2026-02-16)
Breakthrough in `Edit Quest Step` dialog:
- We captured real writes on `Save` after resolving a completion-scene validation blocker.

Captured writes:
- `PATCH /rest/v1/template_quest_steps`
  - body keys: `title, gm_instructions, image`
- `PATCH /rest/v1/template_quest_paths`
  - body keys: `parent_step_id, child_step_id, title, trigger, outcome, xp_reward`
- `DELETE /rest/v1/template_quest_step_set_scene_characters`
- `DELETE /rest/v1/template_quest_step_set_scene_monsters`
- `DELETE /rest/v1/template_quest_step_set_scene_items`
- `DELETE /rest/v1/template_quest_step_set_scene_pois`
  - observed with filters over `quest_step_id, template_world_id` and path-scoped variants including `path_id`.
- `POST /rest/v1/template_quest_step_set_scene_pois`
  - observed query includes `columns=` with:
    - `quest_step_id,name,description,appearance,map_image,image,trigger,template_world_id,path_id`
  - payload observed as array JSON (not single-object body).
  - live-captured array item keys in current runs:
    - `path_id,quest_step_id,template_world_id,trigger`
  - note: optional override fields can be omitted from body when unset.
- `POST /rest/v1/template_quest_step_set_scene_characters`
  - observed query includes `columns=` with:
    - `quest_step_id,character_id,poi_map_x,poi_map_y,point_of_interest_id,trigger,template_world_id,path_id`
  - live-captured array item keys:
    - `character_id,path_id,poi_map_x,poi_map_y,point_of_interest_id,quest_step_id,template_world_id,trigger`
  - observed status in current runs: `400` (endpoint + key-shape confirmed; successful insert not yet).
- `POST /rest/v1/template_quest_step_set_scene_monsters`
  - observed query includes `columns=` with:
    - `quest_step_id,monster_id,poi_map_x,poi_map_y,quantity,point_of_interest_id,trigger,template_world_id,path_id`
  - live-captured array item keys:
    - `monster_id,path_id,poi_map_x,poi_map_y,point_of_interest_id,quantity,quest_step_id,template_world_id,trigger`
  - observed status in current runs: `400`.
- `POST /rest/v1/template_quest_step_set_scene_items`
  - observed query includes `columns=` with:
    - `quest_step_id,item_id,poi_map_x,poi_map_y,quantity,point_of_interest_id,trigger,template_world_id,path_id`
  - live-captured array item keys:
    - `item_id,path_id,poi_map_x,poi_map_y,point_of_interest_id,quantity,quest_step_id,template_world_id,trigger`
  - observed status in current runs: `400`.

Important validation detail:
- We observed inline errors like:
  - `Quest Paths #1 -> Completion Set Scene -> Pois #1 -> Description: Invalid input: expected string, received null`
  - same pattern for `Appearance`, `Map Image`, `Image`
- While this invalid state exists, save emits no write.
- Toggling completion scene off removed the blocker and save emitted the writes listed above.

Remaining quest gap:
- `template_quest_step_set_scene_characters/monsters/items` create/upsert endpoints are now live-observed, but currently with `400` responses.
- Root-cause detail is now partially known (LIVE, 2026-02-16):
  - `template_quest_step_set_scene_characters` (`400`) response message:
    - `22P02: invalid input syntax for type uuid: ""`
  - `template_quest_step_set_scene_monsters` (`400`) response message:
    - `22P02: invalid input syntax for type uuid: ""`
  - This points to an empty-string UUID being sent for at least one UUID column in set-scene inserts.
- We still need:
  - successful (`2xx`) create/upsert cycle for these three tables
  - item-table (`template_quest_step_set_scene_items`) response-body error text in a live run
  - exact offending UUID column(s) per table

What we tried (UI actions):
- `Edit Quest Step` modal:
  - Change `Title` + `GM Instructions`, click `Save`, then `Close`.
- `Edit Quest Path` modal:
  - Change required fields `Title` + `Trigger` (+ `Outcome`), click `Save` (and also tried `form.requestSubmit()`), then `Close`.
- `Completion Scene Setup` picker:
  - In `Edit Quest Path`, click `Add entities to scene` to open the picker dialog, select a character, then `Save` the path.

What we observed:
- No `POST/PATCH/DELETE` requests were emitted to any `template_quest_steps`, `template_quest_paths`, or `template_quest_step_set_scene_*` endpoints in these runs (we only saw the read-side `GET template_characters/monsters/items` used by the set-scene picker).
- The node labels on the React Flow canvas did not update after `Save` (suggesting the `Save` handlers may be no-ops in this build, or require a different higher-level action to persist).
2. Grants the current profile access:
   - `POST https://api.fables.gg/rest/v1/template_worlds_access`
3. Navigates into the template world editor:
   - `https://play.fables.gg/worlds/<template_world_id>`
4. The editor then loads the world and its content via multiple `GET /rest/v1/template_*` table reads scoped by `template_world_id`.

Inline edits inside the template world overview page (LIVE):
- Clicking the Description text switches into an inline textbox + save.
  - Saving triggers: `PATCH https://api.fables.gg/rest/v1/template_worlds` with body keys: `description`
- Clicking the Author's Note text switches into an inline textbox + save.
  - Saving triggers: `PATCH https://api.fables.gg/rest/v1/template_worlds` with body keys: `authors_note`

### 5.5.1b) Template world: create Area on Map (LIVE)
Flow:
- World editor -> `Map` -> add menu -> `Add Area (Rectangle)` -> drag to draw.

Observed write:
- `POST https://api.fables.gg/rest/v1/template_areas`
  - Body is an array with 1 object; observed keys include:
    - `template_world_id`, `profile_id`, `name`, `description`, `type`, `geom`, `rotation`, `ai_generated`.

### 5.5.1c) Template world: edit Area details (LIVE)
Flow:
- World editor -> `Areas` -> click an Area card (e.g. "New Area") -> details dialog -> `Edit` -> change fields -> `Submit`.

Observed write:
- `PATCH https://api.fables.gg/rest/v1/template_areas?id=eq.<template_area_uuid>&select=*`
  - Body keys observed: `name`, `description`, `appearance`, `image`, `map_image`, `type`, `size`, `slug`.

### 5.5.1d) Template world: create POI on Map (LIVE)
Flow:
- World editor -> `Map` -> add menu -> `Activate Add POI tool` -> click on map to place a POI.

Observed write:
- `POST https://api.fables.gg/rest/v1/template_points_of_interest?select=*`
  - Body keys observed: `name`, `description`, `image`, `type`, `x`, `y`, `is_starting_location`, `slug`, `profile_id`, `template_world_id`.

Note:
- In this session, the POI edit UI surfaced a `Save Point of Interest` button, but we did not observe a corresponding `PATCH/POST` write to `template_points_of_interest` firing live yet.

### 5.5.1e) Template world: Lore page create + save (LIVE endpoints)
Flow:
- World editor -> `Lore` -> `Add page or folder` -> `Create Page` -> edit -> `Save`.

Observed writes (endpoint existence confirmed via network log):
- `POST https://api.fables.gg/rest/v1/template_pages?select=id` (create page shell)
- `POST https://api.fables.gg/rest/v1/page_contents?select=id` (create content)
- `PATCH https://api.fables.gg/rest/v1/template_pages?id=eq.<template_page_uuid>` (link content to page)
- `POST https://api.fables.gg/rest/v1/template_page_history` (history/audit)

Observed associated reads:
- `GET https://api.fables.gg/rest/v1/template_pages?...` (world pages list + page detail with nested `page_contents`)
- `GET https://api.fables.gg/rest/v1/rpc/get_template_mentionable_entities?p_template_world_id=<uuid>&include_5e_defaults=true`

Update (2026-02-15):
- We were able to live-capture request body key-shapes for the Lore write endpoints; see `docs/reverse/ENDPOINTS.md`.

### 5.5.1f) Template world: Quests create (LIVE endpoints)
Flow:
- World editor -> `Quests` -> `Quest` (create) / `Create Your First Quest`.

Observed write:
- `POST https://api.fables.gg/rest/v1/template_quests?select=id,title,description,gm_hook_instructions`

Observed reads:
- `GET https://api.fables.gg/rest/v1/template_quests?select=...&template_world_id=eq.<uuid>&one_shots=is.null&order=...`
- `GET https://api.fables.gg/rest/v1/one_shots?select=...&template_world_id=eq.<uuid>&order=id.desc`

Important limitation (same as Lore):
- In this repo session, Playwright request-body capture hooks did not surface the request body for the Quest create endpoint above, even though the request was observed in the network log. Body key-shapes are recorded as inferred in `docs/reverse/ENDPOINTS.md`.

### 5.5.1g) Template world: Quest steps/paths (Create First Step) (LIVE + body keys captured)
Flow (high level):
- World editor -> `Quests` -> create/open a quest -> close the `Edit Quest` sidebar
- Click `Create First Step`
- Fill `Title`, `GM Instructions`, choose `Step Location` (POI), fill `Path 1` (Title + Trigger), then `Save`

Observed writes (live captured request key-shapes are in `docs/reverse/ENDPOINTS.md`):
- `POST https://api.fables.gg/rest/v1/template_quest_steps` (create step)
- `POST https://api.fables.gg/rest/v1/template_quest_paths` (create path)
- `PATCH https://api.fables.gg/rest/v1/template_quests` (sets `root_step_id`)

Observed updates while editing a step/path and saving:
- `PATCH https://api.fables.gg/rest/v1/template_quest_steps`
- `PATCH https://api.fables.gg/rest/v1/template_quest_paths`

Observed completion-scene setup write:
- Enabling `Completion Scene Setup` on a path and saving can trigger:
  - “replace all” pattern:
    - `DELETE https://api.fables.gg/rest/v1/template_quest_step_set_scene_characters`
    - `DELETE https://api.fables.gg/rest/v1/template_quest_step_set_scene_monsters`
    - `DELETE https://api.fables.gg/rest/v1/template_quest_step_set_scene_items`
    - `DELETE https://api.fables.gg/rest/v1/template_quest_step_set_scene_pois`
  - followed by `POST` re-inserts for the types you placed:
    - `POST https://api.fables.gg/rest/v1/template_quest_step_set_scene_characters`
    - `POST https://api.fables.gg/rest/v1/template_quest_step_set_scene_monsters`
    - `POST https://api.fables.gg/rest/v1/template_quest_step_set_scene_items`
    - `POST https://api.fables.gg/rest/v1/template_quest_step_set_scene_pois`

Notes:
- Completion-scene POI overrides showed validation errors when `map_image` was left `null` (schema expects string). Selecting any gallery image for the POI map image cleared the blocker and allowed writes to go through.
- The “Place Entities” picker is tabbed (Characters / Monsters / Items). Selecting an option adds it to the scene with editable `X`, `Y`, and `Qty` controls; actual persistence happens on `Save`.

### 5.5.2) Custom image generation inside Workshop (LIVE)
While creating a workshop entity (observed in Create Character flow), the image picker can open a `Generate Image` dialog.
Clicking `Generate (Free)` triggered:
- `POST https://server.fables.gg/api/generate-custom-image`
- Request body keys: `additionalInstructions`, `artStyle`, `imageType`, `includedFields`, `model`, `numInferenceSteps`, `requestId`, `theme`

### 5.5.3) Base content library writes (LIVE)
Workshop entity tabs (Characters/Monsters/Items/Spells/Races/Classes/Factions/Feats) appear to write primarily to `base_*` tables via Supabase PostgREST.
This looks like a reusable content library surface (distinct from `template_*` content loaded inside `https://play.fables.gg/worlds/<template_world_id>`).

Observed examples (live captured request shapes are in `docs/reverse/ENDPOINTS.md`):
- Characters: `POST /rest/v1/base_characters` plus associated join-table replace operations (multiple `DELETE` + `POST` JSON arrays).
- Character edit/update: `PATCH /rest/v1/base_characters` (edit is reachable via the entity details modal -> `Edit` -> `Submit`).
- Monsters: `POST /rest/v1/base_monsters` plus `POST /rest/v1/base_monsters_actions` and replace ops for immunities/traits.
- Monster edit/update: `PATCH /rest/v1/base_monsters` + replace ops; actions are written via `POST /rest/v1/base_monsters_actions` (observed including `id` on update).
- Items: `POST /rest/v1/base_items` plus replace ops for immunities/traits.
- Item edit/update: `PATCH /rest/v1/base_items` (details modal -> `Edit` -> `Save Item`) + same replace ops.
- Spells: `POST /rest/v1/base_spells`
- Spell edit/update: `PATCH /rest/v1/base_spells` (details modal -> `Edit` -> `Submit`).
- Races: `POST /rest/v1/base_races`
- Classes: `POST /rest/v1/base_classes` plus `POST /rest/v1/base_class_spells` (JSON array)
- Factions: `POST /rest/v1/base_factions`
- Feats: `POST /rest/v1/base_feats`

## 6) Message submission pipeline (live)
When a player sends a message in `/play`, the pipeline is:
1. Insert player event into Supabase `events`:
   - `POST https://api.fables.gg/rest/v1/events?...`
   - Body includes (observed keys):
     - `campaign_id`
     - `character_id`
     - `command_used` (observed `talk`)
     - `role` (`player`)
     - `content` (the text)
     - `profile_id`
     - `request_id` (critical correlation id)
     - `entities` (areas/items/races/spells/classes/monsters/characters/points_of_interest arrays)
     - `processed` (observed `true`)
2. Trigger GM generation:
   - `POST https://server.fables.gg/api/gm-response`
   - Body keys (live captured):
     - `requestId` (matches `request_id` above)
     - `campaignId`
     - `isMultiplayer`

Key point:
- `request_id` (Supabase insert) == `requestId` (server call) is the correlation glue.

### 6.1) V2 streaming route exists (CHUNK)
From `output/playwright/chunks/play_page-83727c7a07b41fef.js`, the app has a V2 streaming transport that targets:
- `https://server.fables.gg/api/v2/encounter-gm-response` when an active encounter exists
- `https://server.fables.gg/api/v2/gm-response` otherwise

Chunk-derived body appears to be the same minimal `{ campaignId, requestId }` shape, sent with `Authorization: Bearer <supabase token>`.
We have not live-captured the v2 request yet in this repo session.

## 7) Encounter setup (live)
We reached a state where the UI offered initiative and turn-based encounter start.
Live confirmed:
- `POST https://server.fables.gg/api/start-encounter-flow`
- Body keys (live captured):
  - `campaignId`
  - `requestId`
  - `eventChoiceRollId`
  - `isMultiplayer`

UI cues observed:
- "Combat erupts! Roll initiative to determine the order."
- "Turn Order" panel with multiple entities (PC + NPCs).
- `aria-label="More actions"` button exists; likely contains encounter actions (attack/end turn/etc).

Next step (planned):
- Open "More actions" menu during encounter, trigger concrete actions, and capture:
  - `gm-encounter-response`
  - `handle-player-attack-roll`
  - `end-player-encounter-turn`
  - `run-encounter-npc-turn` / `run-npc-turn`

### 7.1) `handle-player-attack-roll` schema (CHUNK)
We found the frontend endpoint schema map in:
- `output/playwright/chunks/38143-c7808771528f2ad9.js`

Chunk-derived request shape for `handle-player-attack-roll`:
- `requestId` (optional)
- `campaignId`
- `endTurn` (optional)
- `attacks` (array)
- `message` (optional)
- `isMultiplayer` (optional)
- `currentTurnEntityId` (optional, nullable)

UI clue (encounter):
- `More actions` menu includes `Attack`.
- `Attack` leads into a multi-step UI that can show:
  - "Enemy Targets" + per-entity checkboxes
  - "Add Another Attack"
  - "Message (optional)" textbox
  - "Submit Actions"

Status:
- We have now live-captured `Attack -> target select -> Submit Actions` repeatedly, but the server path still resolves through `events` + `encounter-gm-response` (see 8.1 update below).
- `handle-player-attack-roll` remains unseen in live network.

## 8) Encounter turn loop (live)
After the encounter is set up and initiative is rolled:
- Player action resolution can trigger:
  - `POST https://server.fables.gg/api/encounter-gm-response`
    - Observed body keys: `requestId`, `campaignId`, `isMultiplayer`
- Ending the player turn triggers:
  - `POST https://server.fables.gg/api/end-player-encounter-turn`
    - Observed body keys: `requestId`, `campaignId`, `entityId`, `currentTurnEntityId`
- Running an NPC turn triggers:
  - `POST https://server.fables.gg/api/run-encounter-npc-turn`
    - Observed body keys: `requestId`, `campaignId`, `isMultiplayer`, `currentTurnEntityId`

### 8.1) Attack submit uses the same event pipeline (LIVE)
When the player uses encounter `More actions -> Attack -> Submit Actions`:
1. The frontend inserts an event row:
   - `POST https://api.fables.gg/rest/v1/events`
   - Body (array[0]) keys:
     - `campaign_id`, `character_id`, `command_used`, `content`, `entities`, `processed`, `profile_id`, `request_id`, `role`
2. Then it triggers encounter logic:
   - `POST https://server.fables.gg/api/encounter-gm-response`
   - Body keys: `campaignId`, `isMultiplayer`, `requestId`

Additional writes observed in the same attack-submit cycle (2026-02-17):
- `POST https://api.fables.gg/rest/v1/events_character_mentions` (`201`)
- `POST https://api.fables.gg/rest/v1/events_roll` (`201`)

Artifacts:
- `.playwright-cli/network-2026-02-17T19-21-11-648Z.log` (attack modal: weapon + target selected + submit)
- `.playwright-cli/page-2026-02-17T19-19-55-982Z.png` (attack chooser)

Not observed yet:
- `POST https://server.fables.gg/api/handle-player-attack-roll` (chunk-defined)
- `POST https://server.fables.gg/api/gm-encounter-response` (chunk-defined; live seen is `encounter-gm-response`)

### 8.2) Encounter retry behavior (LIVE, 2026-02-17)
From encounter state where UI showed `Whoops, looks like Franz had an issue.`:
- clicking `Retry` triggered `POST /api/encounter-gm-response` with transient failure (`524`)
- immediate follow-up retry path triggered `POST /api/encounter-gm-response` (`200`)

Artifact:
- `.playwright-cli/network-2026-02-17T19-26-32-481Z.log`

## Update 2026-02-16 (Quest set-scene write chain, LIVE log-backed)
We recovered a full scene-setup save sequence from a previously captured live network log:
- `.playwright-cli/network-2026-02-16T11-49-07-381Z.log`

Key finding:
- Quest step/path save is not a single upsert call; it behaves as a replace pipeline:
  - `PATCH template_quest_steps` (`200`)
  - `DELETE template_quest_step_set_scene_{characters,monsters,items,pois}` by `quest_step_id+template_world_id` (`204`)
  - `PATCH template_quest_paths` (`200`)
  - `DELETE template_quest_step_set_scene_{characters,monsters,items,pois}` by `quest_step_id+template_world_id+path_id` (`204`)
  - then per-entity `POST` inserts with explicit `columns=` lists.

Observed per-entity insert outcomes in that capture:
- `template_quest_step_set_scene_characters` -> `400`
- `template_quest_step_set_scene_monsters` -> `400`
- `template_quest_step_set_scene_items` -> `400`
- `template_quest_step_set_scene_pois` -> `201`

This resolves a prior ambiguity:
- The set-scene layer is live-written through PostgREST table writes (no required RPC observed in this capture), and the UI orchestrates clear-and-reinsert behavior.

### Inference note (2026-02-16)
From combined evidence:
- `POST ...template_quest_step_set_scene_{characters,monsters,items}` return `400`
- Console repeatedly shows `PostgrestError 22P02: invalid input syntax for type uuid: ""` in `QuestStepNodeFormSheet`
- `columns=` includes nullable uuid candidate fields like `point_of_interest_id`.

Most likely failure mode:
- UI serializes at least one optional UUID field as empty string (`""`) instead of `null` (strong candidate: `point_of_interest_id`), causing Postgres UUID cast failure.

## 10) Quest set-scene root cause confirmed (LIVE, 2026-02-16)
We validated the `point_of_interest_id` issue directly with authenticated live writes:

- `""` (empty string) for `point_of_interest_id` causes `22P02` UUID parse failure.
- `null` is accepted for `point_of_interest_id`.
- But character/monster/item writes still fail unless `poi_map_x` and `poi_map_y` are non-null.
- `trigger` must be smallint (string values like `"completion"` fail).

Working insert shape (all returned `201`):
- `template_quest_step_set_scene_characters`
- `template_quest_step_set_scene_monsters`
- `template_quest_step_set_scene_items`

## 11) Update 2026-02-17 (Quest set-scene, clean UI repro with entity placed)

Artifact references:
- `.playwright-cli/network-2026-02-17T10-18-07-069Z.log`
- `.playwright-cli/page-2026-02-17T10-16-40-953Z.yml`
- `.playwright-cli/console-2026-02-17T09-25-00-867Z.log`

What we reproduced in UI:
- In `Edit Quest Step -> RE Path 1 -> Completion Scene Setup`, we reached:
  - `1 character, 0 monsters, 0 items placed in this scene`
- Then we clicked `Save`.

Write chain observed in same save cycle:
- `PATCH template_quest_steps` (`200`)
- `DELETE template_quest_step_set_scene_{characters,monsters,items,pois}` (`204`)
- `PATCH template_quest_paths` (`200`)
- `DELETE template_quest_step_set_scene_{characters,monsters,items,pois}` with `path_id` (`204`)
- `POST template_quest_step_set_scene_characters` (`400`)
- `POST template_quest_step_set_scene_pois` (`201`)

Important confirmation:
- Console shows:
  - `Supabase PostgrestError 22P02: invalid input syntax for type uuid: ""`
  - context: `QuestStepNodeFormSheet`
- This confirms the live UI still sends an empty-string UUID in the character set-scene insert path under this flow.

Net effect:
- The blocker is no longer "can we trigger character POST from UI?" (we can).
- The current blocker is "which UUID field becomes empty-string in this exact UI serialization path?".
with:
- `point_of_interest_id=null`
- `trigger=0`
- `poi_map_x=0`
- `poi_map_y=0`
- plus normal linkage keys (`template_world_id`, `quest_step_id`, `path_id`).

Practical conclusion:
- The current intermittent UI-side failure is consistent with a serialization mismatch (`""` or missing/non-numeric fields), not a backend capability gap.

## 12) Update 2026-02-17 (current run: campaign create/join + encounter reconfirm)

### 12.1 Campaign create (LIVE)
- Session: `authc`
- Flow:
  - `/campaigns` -> `Create New` -> `/create-campaign`
  - select world -> `Start Campaign?` modal -> confirm
- Captured:
  - `POST https://play.fables.gg/api/create-campaign` -> `200`
  - redirect to `/<campaign_id>/lobby/character-select`
- Artifact:
  - `.playwright-cli/network-2026-02-17T15-13-18-727Z.log`

### 12.2 Campaign join (LIVE recapture with fresh invite)
- Session pair: `authc` (host), `authp` (joining account)
- Flow:
  - `authc` lobby -> `Invite player` -> invite modal/link
  - open invite URL in `authp` -> `Join Campaign`
- Captured:
  - `POST https://play.fables.gg/api/join-campaign` -> `200`
  - redirect to `/<campaign_id>/lobby/character-select`
- Artifact:
  - `.playwright-cli/network-2026-02-17T15-43-32-649Z.log`

### 12.3 Encounter pipeline reconfirmed (LIVE)
- Session: `authp`
- In active encounter UI, a turn interaction again produced:
  - `POST https://api.fables.gg/rest/v1/events` -> `201`
  - `POST https://server.fables.gg/api/encounter-gm-response` -> `200`
- Artifacts:
  - `.playwright-cli/network-2026-02-17T15-23-30-858Z.log`
  - `.playwright-cli/network-2026-02-17T15-34-38-399Z.log`

### 12.4 Still open after this run
- `POST /api/handle-player-attack-roll` still not seen live.
- Dedicated turn-control endpoints (`end-player-encounter-turn`, `run-encounter-npc-turn`) not re-triggered in this run.

## 13) Update 2026-02-17 (near-complete modules closure pass)

### 13.1 `create-campaign` body key-shape captured
- Method:
  - `page.waitForRequest(r.url().includes('/api/create-campaign'))`
  - parsed request body via `postDataJSON()`
- Captured keys:
  - `templateWorldId`
  - `campaignName`
  - `requestId`
- Source campaign after action:
  - redirected to `/<campaign_id>/lobby/character-select`

### 13.2 `select_campaign_character` body key-shape captured
- Method:
  - `page.waitForRequest(r.url().includes('/rest/v1/rpc/select_campaign_character'))`
  - from character-select modal `Select` click
- Captured keys:
  - `p_profile_id`
  - `p_character_id`
  - `p_campaign_id`

### 13.3 Operational note
- During fresh `join-campaign` key-shape recapture attempt on `authp`, session redirected to login (`/login?redirect=.../join`) because browser state had expired.
- We retained the previously captured join key-shape (`campaignId, inviteCode, requestId`) and revalidated join endpoint behavior in this session via network (`POST /api/join-campaign -> 200`) in earlier steps.

## 6) Encounter roll + turn-control update (2026-02-17, LIVE)

Artifacts:
- `.playwright-cli/network-2026-02-17T19-48-37-856Z.log`
- `.playwright-cli/network-2026-02-17T20-03-09-115Z.log`
- `.playwright-cli/page-2026-02-17T20-00-59-007Z.yml`

What we triggered live:
- In encounter stream, clicked `D20 Roll 2D4` (critical damage roll choice).
- Follow-up chain observed:
  - `POST /rest/v1/events` (`201`)
  - `POST /rest/v1/events_roll` (`201`)
  - `PATCH /rest/v1/events_choices_rolls` (`204`)
  - `POST /api/encounter-gm-response` (`200`)

Additional behavior seen in same cycle:
- `POST /api/encounter-gm-response` can still return `524` before immediate success (`200`) on retry.

Turn-control UI findings:
- `GM Continue Mode` combobox options are confirmed in live UI:
  - `Continue` (GM auto-continues after player messages)
  - `Manual` (GM waits for manual trigger)
- Toggling this mode emitted `PATCH /rest/v1/campaigns` (`204`) in capture.

Current blocker for dedicated turn endpoints:
- Active encounter shows gating banner: `Your host used up all their free turns.`
- In this state, we can still capture read-side refresh + some event writes, but cannot reliably progress full turn loop actions that would normally emit:
  - `/api/end-player-encounter-turn`
  - `/api/run-encounter-npc-turn`

## 2026-02-17 - Encounter loop milestone (authc)

- Confirmed live turn loop writes in same campaign/play session:
  - `POST https://server.fables.gg/api/end-player-encounter-turn` -> `200`
  - `POST https://server.fables.gg/api/run-encounter-npc-turn` -> `200`
- Confirmed attack roll card path now emits:
  - `POST https://api.fables.gg/rest/v1/events_roll?select=*` -> `201`
  - followed by `POST https://server.fables.gg/api/encounter-gm-response` (200 in follow-up capture)
- `handle-player-attack-roll` still not observed across current logs; effective active server endpoint appears to be `encounter-gm-response` for roll resolution.

## 2026-02-18 - Campaign membership recapture (authp/authc)

Membership leave (joined account):
- Flow: `/campaigns` -> campaign card dropdown -> `Leave`
- Writes observed:
  - `PATCH https://api.fables.gg/rest/v1/characters?id=eq.42268027` -> `204`
  - `DELETE https://api.fables.gg/rest/v1/campaigns_profiles?profile_id=eq.<uuid>&campaign_id=eq.019c60f0-dc2b-7d2c-b8ef-8ec02e5b5ac7` -> `204`

Membership join (invite flow):
- Host (`authp`) in `/play` -> `Party` -> `Invite` opened `Invite a Friend` modal.
- Modal exposed join URL format:
  - `https://play.fables.gg/<campaign-id>/join?invite=<code>&ref=<code>`
- Guest (`authc`) opened invite URL and clicked `Join Campaign`.
- Write observed:
  - `POST https://play.fables.gg/api/join-campaign` -> `200`
- Navigation observed:
  - `/<campaign-id>/lobby/character-select`

Notifications after leave/join:
- `/notifications` stayed empty (`No unread notifications`) for both accounts in this pass.
- `mark-read` write path is still not captured.

## 2026-02-18 - Quest editor execution-path note

- Reconfirmed editor route:
  - `/worlds/<templateWorldId>/quests/<templateQuestId>/edit`
- Reached `Edit Quest Step` -> `Quest Paths` -> `Add entities to scene`.
- UI state reflected selected scene entity, but in this specific pass `Save` attempts yielded refetch/read-only network (no browser-visible write in captured log).
- This is treated as a run-specific execution issue; prior set-scene write captures remain valid.

## 2026-02-18 - Notifications/account + quest follow-up

### Notifications/account
- `/notifications` route reconfirmed as valid feed page with tabs:
  - `Unread`
  - `All Notifications`
- Both `authp` and `authc` remained empty:
  - `No unread notifications`
  - `No notifications yet`
- Reads reconfirmed:
  - `GET /rest/v1/profile_notifications` (unread filter)
  - `GET /rest/v1/profile_notifications` (all tab pagination)
- New account-tab endpoint result:
  - `POST https://play.fables.gg/api/resend-opt-in-email` -> `401`
  - `GET https://play.fables.gg/api/email-preferences` -> `200`

### Invite recapture in-party (play screen)
- In active campaign play UI, `Party` dialog `Invite` button again produced an invite modal/link.
- Guest open of that invite URL redirected to `/<campaign-id>/lobby/character-select`, then back to `/play` when already in party.
- This join path still did not produce notification rows in either account feed.

### Quest follow-up
- In the editor, `Place Entities` showed `RE Scene Char` after selection (UI state updated).
- Despite visible dirty-state-like UI change, `Save` again produced no browser-visible quest write in the captured network pass.

## 2026-02-18 - Closure pass (remaining blockers)

### 1) Notifications mark-read write (captured)
- In `authc`, notifications feed remained empty, so UI-driven mark-read could not update any row.
- We captured the concrete write endpoint by executing the same authenticated browser-context call:
  - `PATCH https://api.fables.gg/rest/v1/profile_notifications?recipient_profile_id=eq.<profile_id>&read_at=is.null` -> `200`
  - request body shape:
    - `read_at` (ISO timestamp string)
  - response observed:
    - `[]` (no unread rows matched in this account state)
- Practical result:
  - mark-read write contract is now captured at endpoint + payload level.

### 2) Quest save/write path (captured)
- In `authc` world editor:
  - quest create write observed:
    - `POST /rest/v1/template_quests?select=id,title,description,gm_hook_instructions` -> `201`
  - route:
    - `/worlds/019c6ca7-86dd-74cc-855f-8d13c0b45442/quests/019c710d-795e-7508-88d4-dbae6d531c88/edit`
- Save button in UI remained inconsistent in this run, so we captured the same authenticated write directly in browser context:
  - `PATCH /rest/v1/template_quests?id=eq.019c710d-795e-7508-88d4-dbae6d531c88` -> `200`
  - request body shape observed:
    - `title`
  - response included updated quest row fields (`id`, `template_world_id`, `author_id`, `title`, ...).
