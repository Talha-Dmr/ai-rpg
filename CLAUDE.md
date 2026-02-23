# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **reverse engineering documentation project** for the Friends & Fables web application (play.fables.gg). It is not a code project but rather a research repository documenting the API surface, data flows, and behaviors of the external application through passive observation.

## Guardrails

- **Passive/behavioral RE only**: UI flows, network requests, frontend JS chunk analysis
- **No auth bypass, no exploits**
- **Do not record secrets**: bearer tokens, cookies, emails, JWTs, invite codes
- **Store only endpoint paths + request body key-shapes** (not values)

## Repository Structure

```
reverse/
  NOTES.md       # Detailed flows, observations, and correlations
  STATUS.md      # High-level progress tracker with module coverage scores
  ARTIFACTS.md   # Index of Playwright capture artifacts
  ENDPOINTS.md   # Comprehensive endpoint map with minimal schemas

.playwright-cli/ # Playwright session artifacts (kept out of git)
  page-*.yml     # Page snapshots (accessibility tree)
  network-*.log  # Network request/response logs
  console-*.log  # Browser console output
```

## Application Architecture

The target application has three backend surfaces:

1. **`api.fables.gg/rest/v1/*`** - Supabase PostgREST + RPC (data plane)
   - Direct table reads/writes
   - RPC functions for complex operations

2. **`server.fables.gg/api/*`** - Game logic API (control plane)
   - Requires `Authorization: Bearer <supabase_access_token>`
   - GM response generation, encounter handling, image generation

3. **`play.fables.gg/api/*`** - Next.js app routes
   - Campaign creation/join, billing checkout, portal sessions

## Key Correlation Patterns

- **Request correlation**: `events.request_id` (Supabase) == `requestId` (server.fables.gg)
- **Quest set-scene writes**: Use "replace all" pattern (DELETE then POST)
- **Optional UUID fields**: Must be sent as `null`, not empty string `""`

## Playwright Session Notes

- Sessions are named: `authc` (account 1), `authp` (account 2)
- UI elements using hover/opacity may require DOM event dispatch (`pointerdown/mousedown/click`) instead of direct `click()`
- Request body capture requires `addInitScript` wrapper for fetch/XHR before navigation
- `playwright-cli run-code` expects `async (page) => { ... }` function body

# Project
Next.js 16 (App Router) + TypeScript + Tailwind CSS.
Package manager: pnpm.

# Commands
- Dev: pnpm dev
- Lint: pnpm lint
- Typecheck: pnpm -s exec tsc -p tsconfig.json --noEmit (if configured)
- Build: pnpm build

# UI rules
- Use Tailwind utilities; avoid ad-hoc inline styles.
- Use consistent spacing (4/8px grid) and consistent radii.
- Every interactive element must have visible focus styles.
- Prefer Server Components; add "use client" only when necessary.
- Use next/font for fonts and next/image for images.

## Module Coverage (as of 2026-02-18)

| Module | Coverage | Automation |
|--------|----------|------------|
| Campaign management | 5/5 | 5/5 |
| Lobby + character select | 5/5 | 5/5 |
| Play (events -> GM) | 4/5 | 3/5 |
| Encounter/combat | 4/5 | 3/5 |
| Workshop authoring | 4/5 | 4/5 |
| Image Studio | 4/5 | 3/5 |
| Billing/credits | 4/5 | 3/5 |
| Settings/account | 4/5 | 3/5 |

Overall: **Coverage 82.2%**, **Automation 66.7%**
