# Playwright Artifacts (Local)

These files were generated during the 2026-02-14 session while driving an authenticated browser session (`--session auth`).

Important:
- Some artifact logs may contain personal identifiers (campaign ids, profile ids) or tokens depending on capture method.
- Do not paste raw artifacts into public issues; redact first.

## Snapshots (YAML)

Character select / lobby / play:
- `.playwright-cli/page-2026-02-14T12-54-45-155Z.yml` (character select)
- `.playwright-cli/page-2026-02-14T12-55-35-910Z.yml` (character select refresh)
- `.playwright-cli/page-2026-02-14T12-59-17-922Z.yml` (lobby)
- `.playwright-cli/page-2026-02-14T12-59-48-985Z.yml` (play screen, first usable)

Encounter/initiative state:
- `.playwright-cli/page-2026-02-14T13-05-27-574Z.yml` (initiative + "start encounter" prompt)
- `.playwright-cli/page-2026-02-14T13-06-06-684Z.yml` (post-click state)
- `.playwright-cli/page-2026-02-14T13-07-11-125Z.yml` (turn order panel visible)

## Network logs

Early auth'd captures:
- `.playwright-cli/network-2026-02-14T12-54-45-823Z.log`
- `.playwright-cli/network-2026-02-14T12-57-23-968Z.log`
- `.playwright-cli/network-2026-02-14T12-58-46-931Z.log`
- `.playwright-cli/network-2026-02-14T12-59-18-679Z.log`
- `.playwright-cli/network-2026-02-14T12-59-49-713Z.log`
- `.playwright-cli/network-2026-02-14T13-00-34-115Z.log` (first `server.fables.gg/api/gm-response` observed)
- `.playwright-cli/network-2026-02-14T13-01-05-496Z.log` (additional `gm-response` calls)
- `.playwright-cli/network-2026-02-14T13-06-07-464Z.log` (encounter UI context; `gm-response` present)

## Console logs

Example:
- `.playwright-cli/console-2026-02-14T12-54-40-775Z.log`

## New artifacts (2026-02-17)

Encounter action submit + retry:
- `.playwright-cli/page-2026-02-17T19-19-55-982Z.png` (attack chooser modal)
- `.playwright-cli/network-2026-02-17T19-21-11-648Z.log` (attack submit cycle: `events` + `events_character_mentions` + `events_roll` + `encounter-gm-response`)
- `.playwright-cli/network-2026-02-17T19-23-08-983Z.log` (continue/retry path: `encounter-gm-response`)
- `.playwright-cli/network-2026-02-17T19-26-32-481Z.log` (retry path showing `524` then `200`)

## New artifacts (2026-02-17, late pass)

Encounter roll-choice + mode toggle:
- `.playwright-cli/network-2026-02-17T19-48-37-856Z.log` (roll-choice submit cycle; includes `events_roll` + `events_choices_rolls PATCH` + `encounter-gm-response`)
- `.playwright-cli/page-2026-02-17T20-00-59-007Z.yml` (GM Continue Mode dropdown opened; `Continue` and `Manual` options visible)
- `.playwright-cli/network-2026-02-17T20-03-09-115Z.log` (mode-toggle + encounter follow-up network sequence)

## 2026-02-17 - key artifacts (encounter loop confirmation)

- `.playwright-cli/network-2026-02-17T21-29-13-383Z.log`
  - contains `POST /api/end-player-encounter-turn => 200`
- `.playwright-cli/network-2026-02-17T21-34-46-711Z.log`
  - contains `POST /api/run-encounter-npc-turn => 200`
- `.playwright-cli/network-2026-02-17T21-51-12-343Z.log`
  - contains `POST /rest/v1/events_roll?select=* => 201` during attack roll card flow
- `.playwright-cli/network-2026-02-17T21-52-54-381Z.log`
  - stable follow-up capture with encounter loop endpoints all returning success

## 2026-02-17 - notifications retry (two-account)

- `.playwright-cli/page-2026-02-17T23-09-24-579Z.yml`
  - Party modal invite flow in `authp`; contains generated join URL in Invite dialog.
- `.playwright-cli/network-2026-02-17T23-11-12-310Z.log`
  - join-path activity and repeated `GET /rest/v1/profile_notifications` reads; no notifications write.
- `.playwright-cli/page-2026-02-17T23-12-30-602Z.yml`
  - `authp` notifications page after invite/join cycle; still `No unread notifications`.
- `.playwright-cli/network-2026-02-17T23-12-31-392Z.log`
  - notifications reads (`Unread` + `All`) reconfirmed; no mark-read write.

## 2026-02-18 - campaign membership + invite recapture

- `.playwright-cli/network-2026-02-18T11-18-43-365Z.log`
  - campaign dropdown `Leave` path in `authc`; contains:
    - `PATCH /rest/v1/characters?id=eq.42268027 => 204`
    - `DELETE /rest/v1/campaigns_profiles?... => 204`
- `.playwright-cli/page-2026-02-18T11-29-35-561Z.yml`
  - `authp` Party -> Invite modal; includes full join URL format with `invite` and `ref` query params.
- `.playwright-cli/network-2026-02-18T11-33-49-971Z.log`
  - invite landing `Join Campaign` path in `authc`; contains:
    - `POST https://play.fables.gg/api/join-campaign => 200`
    - follow-up navigation to `/<campaign-id>/lobby/character-select`

## 2026-02-18 - quest editor pass (execution-path blocker)

- `.playwright-cli/page-2026-02-18T10-50-39-281Z.yml`
  - quest editor canvas with quest/step/path nodes (`.../quests/<id>/edit`).
- `.playwright-cli/page-2026-02-18T10-54-02-551Z.yml`
  - `Edit Quest Step` dialog with expanded `RE Path 1`.
- `.playwright-cli/page-2026-02-18T10-55-08-113Z.yml`
  - `Add entities to scene` modal with `Characters/Monsters/Items` tabs.
- `.playwright-cli/network-2026-02-18T10-59-52-864Z.log`
  - save attempt pass in this run showed read/refetch traffic only (no browser-visible quest write in this capture).

## 2026-02-18 - notifications/account + invite + quest follow-up

- `.playwright-cli/network-2026-02-18T12-29-17-230Z.log`
  - `GET /api/email-preferences => 200`
  - `POST /api/resend-opt-in-email => 401`
  - notifications read query present (`GET /rest/v1/profile_notifications`)
- `.playwright-cli/page-2026-02-18T12-39-58-432Z.yml`
  - `/notifications` page in `authp`; tabs + empty unread feed.
- `.playwright-cli/page-2026-02-18T12-46-47-418Z.yml`
  - `All Notifications` tab in `authp`; `No notifications yet`.
- `.playwright-cli/network-2026-02-18T12-47-58-932Z.log`
  - unread/all feed read endpoints; no notifications write.
- `.playwright-cli/page-2026-02-18T13-01-13-816Z.yml`
  - `authc` notifications all-tab empty confirmation.
- `.playwright-cli/page-2026-02-18T12-53-29-440Z.yml`
  - play-screen Party dialog + `Invite a Friend` modal (fresh invite link visible).
- `.playwright-cli/network-2026-02-18T13-03-12-757Z.log`
  - play-session recapture including lobby RPC reads and `PATCH /rest/v1/campaigns => 204`.
- `.playwright-cli/page-2026-02-18T13-11-03-439Z.yml`
  - quest `Edit Quest Step` with `Place Entities` section expanded.
- `.playwright-cli/page-2026-02-18T13-16-35-425Z.yml`
  - quest UI reflects selected `RE Scene Char` under `Place Entities`.
- `.playwright-cli/network-2026-02-18T13-17-37-061Z.log`
  - quest follow-up pass: read/refetch traffic only; no browser-visible quest write.

## 2026-02-18 - closure artifacts (final blocker capture)

- `.playwright-cli/network-2026-02-18T13-47-16-609Z.log`
  - contains notifications mark-read style write:
    - `PATCH /rest/v1/profile_notifications?recipient_profile_id=eq.<uuid>&read_at=is.null => 200`
  - note: response was empty array in this state (`[]`), meaning no unread rows were updated.

- `.playwright-cli/network-2026-02-18T14-05-38-150Z.log`
  - quest create path in `authc` world:
    - `POST /rest/v1/template_quests?select=id,title,description,gm_hook_instructions => 201`
  - includes follow-up quest editor reads for the created quest.

- `.playwright-cli/network-2026-02-18T14-36-35-023Z.log`
  - quest write path capture (authenticated browser-context call):
    - `PATCH /rest/v1/template_quests?id=eq.019c710d-795e-7508-88d4-dbae6d531c88 => 200`
