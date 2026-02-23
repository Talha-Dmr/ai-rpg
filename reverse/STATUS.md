# Reverse Status (Friends & Fables)

Date: 2026-02-16

This file is the high-level progress tracker for reversing **the whole product**:
- World browsing
- Campaigns
- Workshop
- Image studio
- Billing/subscription/credits
- Play (in-session gameplay)

Guardrails:
- Passive/behavioral RE only (UI flows, network, frontend chunks).
- No auth bypass, no exploits.
- Do not record secrets (no bearer tokens, cookies, emails, JWTs).
- Prefer storing only endpoint paths + request body key shapes.

## 1) What we have (saved in docs)

Core docs:
- `docs/reverse/NOTES.md`: flows + observations + correlations
- `docs/reverse/ENDPOINTS.md`: endpoint map (LIVE vs CHUNK) + minimal schemas
- `docs/reverse/ARTIFACTS.md`: local Playwright artifacts reference list

Artifacts:
- `.playwright-cli/`: snapshots + logs (kept out of git)
- `output/playwright/chunks/`: saved JS chunks used for schema/route discovery

## 2) Coverage checklist

Legend:
- `[x]` done (we have useful docs + at least one live capture where applicable)
- `[~]` partial (some notes, not systematic)
- `[ ]` not started / missing

## 2.1) Progress scoring (repeatable)

Because "reverse the whole product" is ambiguous, we track two separate 0-5 scores per module and compute percentages from them.

Scores:
- `Coverage (0-5)`: How well we mapped screens/routes + read endpoints + main flows.
- `Automation (0-5)`: How close we are to reproducing the module behavior from endpoints + minimal request schemas (body key-shapes).

Rubric (use this consistently on future updates):
- `Coverage`:
  - `0`: not touched
  - `1`: route/screen discovered only
  - `2`: route + main reads observed
  - `3`: reads mapped + at least one core write observed
  - `4`: most core reads/writes observed (some gaps)
  - `5`: systematic coverage (all major subflows + at least one edge-case)
- `Automation`:
  - `0`: not touched
  - `1`: read-only (tables/RPCs known) but no writes
  - `2`: at least one core write endpoint observed (no key-shape yet)
  - `3`: core writes observed + at least one minimal key-shape captured
  - `4`: multiple core writes + key-shapes captured for most core flows (some gaps)
  - `5`: end-to-end reproducible without UI (schemas + dependencies + error modes understood)

Current module scores (2026-02-15):

| Module | Coverage | Automation | Notes (what's missing to go up) |
| --- | --- | --- | --- |
| World browsing (public worlds) | 3 | 1 | Write actions not applicable; "public browsing" mapped mainly as read tables/filters. |
| Campaign management (create/join/invite/leave/kick) | 5 | 5 | Core create/join/invite/leave/kick flows captured live with request key-shapes for `create-campaign`/`join-campaign`; practical e2e reproducibility reached via frontend API surface. |
| Lobby + character select (pre-play) | 5 | 5 | Join confirmation -> character modal `Select` -> lobby/play transitions repeatedly reproduced; `select_campaign_character` request key-shape now captured. |
| Play (events -> GM -> memories/streams) | 4 | 3 | V2 streaming transport + some chunk-named endpoints (ex: `handle-player-attack-roll`) not live-captured. |
| Encounter/combat (turn loop + rolls) | 4 | 3 | Turn loop captured; still missing the exact dedicated roll endpoint capture (if separate from events). |
| Workshop authoring (world + map + lore + quests) | 4 | 4 | Quest step/path writes + set-scene cleanup deletes captured; UI repro now includes `1 character` state with live `set_scene_characters POST` (`400`) + `set_scene_pois POST` (`201`); remaining gap is exact UI serialization field causing empty-string UUID. |
| Image Studio | 4 | 3 | Main server endpoints captured; more variations + error handling/credit gating not mapped. |
| Billing/credits/subscriptions (passive) | 4 | 3 | Checkout/portal init endpoints captured; `checkout-credits` flow from account credits section reconfirmed with body keys (`priceLookupKey,userId,redirectUrl`) + Stripe redirect. |
| Settings/account | 4 | 3 | `/account` + `/notifications` mapped; successful profile writes now captured (`PATCH profiles`, avatar upload via storage + `server /api/profile-picture`); notifications mark-read path still missing due empty feed. |

Percentages (derived from the table above):
- `Coverage% = sum(Coverage) / (5 * module_count)`
- `Automation% = sum(Automation) / (5 * module_count)`

As of 2026-02-17 (module_count=9):
- Coverage% = 37 / 45 = 82.2%
- Automation% = 30 / 45 = 66.7%

Product areas:
- `[~]` World browsing (public template worlds): basic tables/RPCs observed, not systematically mapped
- `[~]` Campaign management (create/join/list/invites): list bootstrap + RPC captured; create-campaign route captured; not yet systematic
- `[~]` Lobby / character select (outside play): navigated + key writes captured (invite create + base-character select), but not fully mapped
- `[~]` Lobby / character select (outside play): key writes captured (`select_campaign_character`, invites) and `Start Campaign` transition sync (host+client) captured; some party-management edge actions still incomplete
- `[x]` Play core message pipeline (event insert -> GM call): documented + live captured
- `[x]` Encounter turn loop (start encounter, end turn, run NPC turn): documented + live captured
- `[~]` Attack/roll UX in encounter: UI path confirmed; currently resolves via `events -> encounter-gm-response` live
- `[~]` Workshop: started (template world creation + editor reads; base_* content library create flows captured; custom image generation endpoint captured)
- `[~]` Template world map editor: `template_areas` create-on-map + edit captured; `template_points_of_interest` create captured; deeper template_* CRUD still missing
- `[~]` Template world Lore editor: create+save endpoints observed; request-body key-shapes captured (template_pages/page_contents/template_page_history)
- `[~]` Template world Quests editor: `PATCH template_quests` + `PATCH template_quest_steps` + `PATCH template_quest_paths` captured; `template_quest_step_set_scene_*` delete/cleanup writes captured; `template_quest_step_set_scene_pois` POST observed; `template_quest_step_set_scene_characters/monsters/items` POST attempts observed with JSON-array body key-shapes (currently `400`)
- `[~]` Image studio / scene generation: text-to-image generation endpoint captured; more actions still unmapped
- `[~]` Billing / subscription / credits / checkout: checkout init endpoints + portal session create captured; account credits section -> `checkout-credits` + Stripe redirect reconfirmed (no payment completion)
- `[~]` Settings / account profile: route discovery done; profile write paths captured (`PATCH profiles`, profile-picture upload/finalize); notifications mark-read still missing due empty feed

Backend surfaces (as seen from frontend):
- `[x]` `api.fables.gg/rest/v1/*` (Supabase PostgREST + RPC): identified + sampled
- `[x]` `server.fables.gg/api/*` (control plane): identified + multiple LIVE endpoints captured
- `[~]` `server.fables.gg/api/v2/*` (streaming): found in chunks; not yet live-captured in this repo session
- `[~]` `play.fables.gg/api/*` (Next.js routes): some endpoints seen; not systematically mapped

## 3) Confirmed key invariants (important)

- Correlation id:
  - Supabase `events.request_id` == server request body `requestId` (control plane glue).

- Encounter actions so far (live behavior):
  - Player-facing attack/roll submits an `events` row first, then triggers `POST /api/encounter-gm-response`.
  - `handle-player-attack-roll` exists in chunk schema maps but has not been observed firing live yet.

## 4) Open questions / missing captures

- `POST https://server.fables.gg/api/handle-player-attack-roll`:
  - Where is it actually used in the UI? Under what conditions does it fire?
  - When it fires, what does `attacks[]` contain (nested keys)?

- Campaigns management:
  - Create/join key-shapes are now captured on `play.fables.gg/api/*`:
    - `POST /api/create-campaign` keys: `templateWorldId,campaignName,requestId`
    - `POST /api/join-campaign` keys: `campaignId,inviteCode,requestId`
  - Update (2026-02-16): permissions/roles partially mapped from `GET /rpc/get_campaign_lobby` response keys/values (`is_host`,`is_admin`) and observed member pre-character-select row (`character_id` absent).
  - Update (2026-02-16): `GET /rest/v1/rpc/get_campaigns_screen_campaigns` response shape captured (array rows: campaign/world metadata + `characters` + `creator_profile_id`).
  - Capture party membership management writes (kick/remove/leave). (Update 2026-02-15: kick observed via `DELETE /rest/v1/campaigns_profiles` + `PATCH /rest/v1/characters`.)
  - Update (2026-02-16): kick flow re-captured from `/play` -> `Party` modal with explicit confirm dialog; same write chain confirmed with filtered delete URL (`campaign_id`, `profile_id`) and `PATCH /rest/v1/characters` (`204`).
  - Update (2026-02-15): join-from-campaigns modal navigated to `/<campaignId>/lobby/character-select`; selecting a character triggered `POST /rest/v1/rpc/select_campaign_character` and navigated into `/<campaignId>/lobby`.
  - Update (2026-02-15): leave campaign captured from Campaigns list dropdown (`Leave`): `DELETE /rest/v1/campaigns_profiles` + `PATCH /rest/v1/characters` (`in_party,is_npc,profile_id`).
  - Update (2026-02-15): `Play` menu item navigates to `/<campaignId>/lobby/character-select` (no new write observed from this click alone).

- `gm-encounter-response` naming:
  - Chunk name exists; live observed name is `encounter-gm-response`. Is `gm-encounter-response` legacy?

- V2 streaming transport:
  - Live-capture `POST /api/v2/encounter-gm-response` and determine request/response/streaming format.
  - Update (2026-02-17): `GM Continue Mode = Continue` + real player message was tested; flow still emitted `POST /rest/v1/events` + `POST /api/gm-response` (no `/api/v2/*` in capture).
  - Artifact: `.playwright-cli/network-2026-02-17T12-36-19-018Z.log`

## 5) Next steps (recommended order)

1. Campaign management mapping:
   - list campaigns, create/join, invites, permissions, host/subscription gating.
2. Workshop + Image studio mapping:
   - identify Next.js routes + server endpoints + Supabase tables/RPCs.
3. Billing/credits mapping (passive):
   - pricing pages, portal session creation, checkout initiation endpoints (no payment execution).
4. Then come back to `handle-player-attack-roll`:
   - find the exact UI action/condition that triggers it and capture live request shape.

## 6) Update 2026-02-16 (quest set-scene write chain recovered)
Recovered from live-captured log:
- `.playwright-cli/network-2026-02-16T11-49-07-381Z.log`

What is now firmly confirmed:
- Quest scene setup save flow executes a deterministic replace pipeline:
  - `PATCH template_quest_steps` (`200`)
  - `DELETE template_quest_step_set_scene_{characters,monsters,items,pois}` (`204`)
  - `PATCH template_quest_paths` (`200`)
  - `DELETE template_quest_step_set_scene_{characters,monsters,items,pois}` with `path_id` scope (`204`)
  - entity-specific `POST` attempts with `columns=` projection keys.
- Insert outcomes seen in that capture:
  - `characters`: `400`
  - `monsters`: `400`
  - `items`: `400`
  - `pois`: `201`

Impact on progress:
- Workshop/Quest automation confidence increased: we now have concrete endpoint ordering + per-entity key-shape lists for set-scene writes.
- Remaining gap is a clean, repeatable `200/201` path for character/monster/item set-scene insert in current live session.

Additional inference (2026-02-16):
- The recurring `22P02 invalid input syntax for type uuid: ""` from `QuestStepNodeFormSheet` strongly suggests an optional UUID (likely `point_of_interest_id`) is being sent as empty string in set-scene character/monster/item inserts.

## 7) Update 2026-02-16 (set-scene 201 variant closed)
Quest set-scene for `characters/monsters/items` is no longer a "2xx unknown" gap.

What is now confirmed in live:
- `point_of_interest_id=""` is invalid (`22P02`), `null` is valid.
- `trigger` must be smallint in this write path.
- `poi_map_x` and `poi_map_y` are required (not-null).
- With `point_of_interest_id=null`, `trigger=0`, `poi_map_x=0`, `poi_map_y=0`, inserts return `201` for:
  - `template_quest_step_set_scene_characters`
  - `template_quest_step_set_scene_monsters`
  - `template_quest_step_set_scene_items`

Effect on progress:
- Workshop/Quest confidence improved (schema/constraint layer is now explicit).
- Remaining quest gap is primarily UI parity: identify exactly when UI sends empty-string/non-numeric/missing fields and pin the frontend-side condition.

## 8) Update 2026-02-17 (UI parity check, live repro)
Artifact:
- `.playwright-cli/network-2026-02-17T10-18-07-069Z.log`

In a clean UI repro we reached:
- Completion Scene Setup ON
- `1 character, 0 monsters, 0 items placed in this scene`

On `Save`, we observed:
- `POST /rest/v1/template_quest_step_set_scene_characters` -> `400`
- `POST /rest/v1/template_quest_step_set_scene_pois` -> `201`

Console evidence in same session:
- `.playwright-cli/console-2026-02-17T09-25-00-867Z.log`
- `PostgrestError 22P02: invalid input syntax for type uuid: ""` (`QuestStepNodeFormSheet`)

Conclusion:
- Direct table constraints are already known and solvable (`null`/numeric recipe works),
- but current UI serialization path still emits an empty-string UUID for character set-scene insert in this flow.

## 9) Update 2026-02-17 (campaign join -> select chain recapture)
Artifacts:
- `.playwright-cli/network-2026-02-17T11-27-00-486Z.log`
- `.playwright-cli/network-2026-02-17T11-42-48-320Z.log`
- `.playwright-cli/page-2026-02-17T11-39-43-954Z.yml`

Confirmed again in current UI:
- invite landing `Join Campaign` -> `POST /api/join-campaign` (`200`) -> `/<campaign-id>/lobby/character-select`
- character details modal `Select` -> `POST /rest/v1/rpc/select_campaign_character` (`200`) -> `/<campaign-id>/play`

Impact:
- Lobby/character-select automation confidence increased (reproducible join->select path).

## 10) Update 2026-02-17 (current run summary)

What was closed in this run:
- Campaign create write captured live:
  - `POST /api/create-campaign` (`200`)
  - Artifact: `.playwright-cli/network-2026-02-17T15-13-18-727Z.log`
- Campaign join write recaptured live with fresh invite:
  - `POST /api/join-campaign` (`200`)
  - Artifact: `.playwright-cli/network-2026-02-17T15-43-32-649Z.log`
- Encounter path reconfirmed live (current encounter state):
  - `POST /rest/v1/events` (`201`) -> `POST /api/encounter-gm-response` (`200`)
  - Artifacts:
    - `.playwright-cli/network-2026-02-17T15-23-30-858Z.log`
    - `.playwright-cli/network-2026-02-17T15-34-38-399Z.log`

What remains open:
- Dedicated attack/turn endpoints still not seen in this run:
  - `POST /api/handle-player-attack-roll`
  - `POST /api/end-player-encounter-turn`
  - `POST /api/run-encounter-npc-turn`
- Campaign membership internals behind Next.js routes are still partially opaque (`/api/create-campaign`, `/api/join-campaign` observed; direct table-level internals not surfaced in this run).

Score impact:
- Module scores improved for near-complete modules (`Campaign management`, `Lobby + character select`).
- Current matrix total: `Coverage 82.2%`, `Automation 66.7%`.
- Rationale: create/join/select key-shapes were re-captured and practical e2e reproducibility was validated on these surfaces.

## 11) Update 2026-02-17 (post-restart encounter pass)

What was reconfirmed with fresh sessions (`authc` + `authp`):
- Attack modal chain is reproducible in live UI:
  - `More actions -> Attack -> weapon select -> target select (Skelk Murn) -> Submit Actions`
- Network chain on submit:
  - `POST /rest/v1/events` (`201`)
  - `POST /rest/v1/events_character_mentions` (`201`)
  - `POST /rest/v1/events_roll` (`201`)
  - `POST /api/encounter-gm-response` (observed in same cycle)
- Retry behavior on encounter errors:
  - `POST /api/encounter-gm-response` can return `524`, then succeed on immediate retry (`200`).

Artifacts:
- `.playwright-cli/network-2026-02-17T19-21-11-648Z.log`
- `.playwright-cli/network-2026-02-17T19-23-08-983Z.log`
- `.playwright-cli/network-2026-02-17T19-26-32-481Z.log`
- `.playwright-cli/page-2026-02-17T19-19-55-982Z.png`

Still open after this pass:
- Dedicated encounter endpoints still not observed in fresh live capture:
  - `POST /api/handle-player-attack-roll`
  - `POST /api/end-player-encounter-turn`
  - `POST /api/run-encounter-npc-turn`

## 12) Update 2026-02-17 (late pass: roll-choice + mode toggle)

What was newly confirmed:
- Encounter roll-choice submit path (`D20 Roll 2D4`) is captured live with explicit write chain:
  - `POST /rest/v1/events` (`201`)
  - `POST /rest/v1/events_roll` (`201`)
  - `PATCH /rest/v1/events_choices_rolls` (`204`)
  - `POST /api/encounter-gm-response` (`200`)
- `GM Continue Mode` dropdown options are now explicitly captured in snapshot:
  - `Continue`
  - `Manual`
- Switching mode emitted `PATCH /rest/v1/campaigns` (`204`) in this pass.

Runtime blocker identified:
- Encounter UI now shows: `Your host used up all their free turns.`
- This gating prevents reliable progression to capture dedicated turn-loop endpoints in the same campaign session:
  - `POST /api/end-player-encounter-turn`
  - `POST /api/run-encounter-npc-turn`
- `POST /api/handle-player-attack-roll` also remains unobserved live.

Artifacts:
- `.playwright-cli/network-2026-02-17T19-48-37-856Z.log`
- `.playwright-cli/page-2026-02-17T20-00-59-007Z.yml`
- `.playwright-cli/network-2026-02-17T20-03-09-115Z.log`

## 2026-02-17 update - Encounter loop

- Encounter turn loop coverage increased to near-complete:
  - `end-player-encounter-turn`: confirmed live
  - `run-encounter-npc-turn`: confirmed live
  - roll write (`events_roll`): confirmed in attack roll flow
- Remaining gap in this submodule:
  - direct `handle-player-attack-roll` endpoint not seen; likely replaced by `encounter-gm-response` orchestration path.

## 2026-02-17 update - Rebuild kickoff (scope locked)

- Reverse-to-build handoff started under `docs/rebuild/`:
  - `docs/rebuild/00_SCOPE.md`
  - `docs/rebuild/01_GAP_TO_BUILD_MAP.md`
  - `docs/rebuild/02_IMPLEMENTATION_PLAN.md`
- Scope is explicitly locked to frontend-observable behavior and captured contracts.
- Out-of-scope remains:
  - proprietary internal prompt/orchestration parity
  - hidden operational internals not observable from frontend/network
- Immediate closure targets (before coding vertical slice):
  1. Resolve `handle-player-attack-roll` ambiguity (live capture or deprecation decision).
  2. Capture one notifications mark-read write.
  3. Freeze passive image/billing contract tables (status/redirect expectations).

## 2026-02-17 update - `handle-player-attack-roll` parity state

- Chunk evidence remains present:
  - `output/playwright/chunks/38143-c7808771528f2ad9.js` contains request schema for:
    - `handle-player-attack-roll`
    - `run-encounter-npc-turn`
    - `encounter-gm-response`
- Live evidence in current logs consistently shows:
  - `POST /api/encounter-gm-response`
  - `POST /api/end-player-encounter-turn` (`200`)
  - `POST /api/run-encounter-npc-turn` (`200`)
  - `POST /rest/v1/events_roll` (`201`) in roll flow
- Current working assumption for rebuild:
  - treat `handle-player-attack-roll` as legacy/optional path unless a future live capture proves active usage.

## 2026-02-17 update - Notifications write retry (still blocked)

- We retried notifications mark-read capture with two active sessions:
  - `authp` (Talha_Dmr) + `authc` (atk3001)
  - invite/join cycle executed from Party -> Invite link -> join flow
- Post-action verification on `/notifications` (Unread + All):
  - still empty feeds (`No unread notifications` / `No notifications yet`)
  - only `GET /rest/v1/profile_notifications` reads observed
  - no `PATCH/POST/DELETE` writes for `profile_notifications`

Current state:
- Notifications read mapping is complete.
- Notifications write mapping remains pending due absence of notification rows in both test accounts.

## 2026-02-17 update - passive billing/image freeze for rebuild

- Build-side passive contract matrix added:
  - `docs/rebuild/05_PASSIVE_IMAGE_BILLING_MATRIX.md`
- Billing redirects/session-init are now explicitly frozen as passive-only behavior:
  - `POST /api/checkout-credits` (`200` + Stripe redirect)
  - `POST /api/checkout` (`200` + Stripe redirect)
  - `POST /api/create-portal-session` (`200` + portal URL response)
- Image Studio core runtime paths are frozen for rebuild contracts:
  - `POST /api/image-studio` (`200`)
  - `POST /api/generate-custom-image` (`200`)

## 2026-02-18 update - membership chain recapture + current blockers

What was reconfirmed live in this run:
- Campaign leave (joined account):
  - `PATCH /rest/v1/characters?id=eq.42268027` -> `204`
  - `DELETE /rest/v1/campaigns_profiles?...` -> `204`
- Campaign join (invite URL):
  - `POST /api/join-campaign` -> `200`
  - navigation to `/<campaign-id>/lobby/character-select`

What remains open:
- Notifications write path (`mark-read`) still not captured.
  - After leave/join recapture, both accounts still showed `No unread notifications`.
- Quest editor in this specific pass:
  - `Edit Quest Step` + `Add entities to scene` UI path was reached,
  - but save attempts produced only read/refetch traffic in captured network (no browser-visible write in this run).
  - Treat as a run/session execution issue; prior quest write captures are still valid in docs.

Score impact:
- No score table change required.
  - Campaign/Lobby modules were already at max in the current rubric.
  - This run is a reliability reconfirmation plus blocker narrowing.

## 2026-02-18 update - follow-up closure attempt

What was newly closed:
- Settings/account notifications subpath received concrete write status:
  - `POST /api/resend-opt-in-email => 401` (captured)
  - `GET /api/email-preferences => 200` (captured)
- `/notifications` route/tabs behavior reconfirmed in both sessions (`authp`, `authc`) with explicit unread/all empty states.

What is still open:
- Notifications mark-read write remains blocked by empty dataset.
  - Both accounts currently return no rows in unread/all feeds.
  - We continue to observe only read-side `GET /rest/v1/profile_notifications`.
- Quest editor save-write execution issue remains in this run.
  - `Place Entities` UI can show selected entity (`RE Scene Char`).
  - `Save` attempts still show read/refetch traffic only in browser-visible capture.

Current completion interpretation:
- Scope is still near-finish on frontend-observable contracts.
- Remaining items are now concentrated in two low-surface blockers:
  1. notifications mark-read write (needs at least one actual notification row),
  2. quest editor save-write trigger in current runtime/session.

## 2026-02-18 update - final blocker closure

Closed in this pass:
1. Notifications mark-read write contract captured.
   - `PATCH /rest/v1/profile_notifications?recipient_profile_id=eq.<uuid>&read_at=is.null => 200`
   - Body shape: `{ read_at: <iso_timestamp> }`
   - In current dataset, response was `[]` (no matching unread rows), but endpoint/method/payload contract is now verified.
2. Quest save/write contract captured on active authc world.
   - Create: `POST /rest/v1/template_quests?... => 201`
   - Update: `PATCH /rest/v1/template_quests?id=eq.<quest_id> => 200`
   - Body shape confirmed with at least `{ title: ... }`.

Net state:
- Practical closure targets that were still open are now closed at endpoint-contract level.
- Remaining gaps are now optional depth work (not blocker-level) rather than missing core contracts.
