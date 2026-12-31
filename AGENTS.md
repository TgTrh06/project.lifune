# AGENTS.md — Lifune (`project.lifune`) Engineering & Product Rules

This repository is the greenfield **Lifune** Personal Life Management Platform (`< 10` family/personal users, **non-SaaS**). Every AI coding agent and contributor must follow these rules strictly.

## 1. Mandatory Progress & OpenAPI Synchronization Rule

Whenever you complete a task or prepare a commit that changes features, schema, endpoints, or UI:
1. **Update `docs/roadmap-progress.json`** (Single Source of Truth for `/roadmap`):
   - Set task `status` (`"Done"` | `"In Progress"` | `"Not Started"` | `"Blocked"` | `"Parked"`), `pct` (`0`..`1`), `startDate`, `endDate`, `commit`, and `note`.
   - Update `updatedAt` and any affected `criteria` (`Tiêu chí Hoàn thành`).
   - Run `node scripts/check-progress-updated.mjs` to double-check (soft reminder, never blocks).
2. **Update `docs/openapi.json`** (Single Source of Truth for `/api-docs`):
   - Update `x-status` (`"live"` | `"building"` | `"coming_soon"`) and schemas whenever endpoints are added, changed, or shipped.
   - **Never** install `@nestjs/swagger` or mount Swagger UI on NestJS — the custom Next.js `/api-docs` Explorer replaces it completely.

## 2. Locked Architecture Decisions (ADR-001 → ADR-009)

- **ADR-001:** Invite-only family/personal app (< 10 users), **non-SaaS**.
- **ADR-002:** `pnpm` + Turborepo monorepo: `apps/web` (Next.js 15 App Router, React 19, Tailwind CSS v4), `apps/api` (NestJS 11 Modular Monolith, Fastify adapter), `packages/shared` (Zod schemas, enums, shared types).
- **ADR-003:** PostgreSQL 16 + **Drizzle ORM** + `UUIDv7` primary keys + `BIGINT` VND amounts + `TIMESTAMPTZ` UTC. No RLS in v1; protect strictly via `WorkspaceGuard` + mandatory `WorkspaceScope` + CI Cross-Workspace Isolation Tests.
- **ADR-004:** **`pg-boss` + `@nestjs/schedule`** inside the NestJS process for v1. **Do NOT add Redis/BullMQ.**
- **ADR-005:** Self-hosted NestJS Auth (`Argon2id` + JWT 15m + DB-backed Refresh Token Rotation 30d + Google Sign-In) with Invite-only registration.
- **ADR-006:** **Opt-in Free/Busy** on `workspace_members`: strip 100% of personal event titles/descriptions before exposing busy blocks to Shared Workspaces or LLMs.
- **ADR-007:** Vercel AI SDK Core (`ai`) Provider Abstraction + Multi-Agent Routing (Flash router → Domain Specialist / Pro planner) + Tiered Approval (`Tier 0` read, `Tier 1` auto+Undo, `Tier 2` Confirm Card) + defer `pgvector` until Phase 5.
- **ADR-008:** Google Integrations: Sign-In + Calendar (v1 pull `syncToken` + push-on-create; v2 two-way webhook) + Sheets (`drive.file`) + Tasks. **Do NOT request Gmail or full Google Drive scopes** (avoids CASA Tier 2).
- **ADR-009:** Vercel Hobby (Web) + Railway (API + Postgres) + Cloudflare R2 (Private object storage).

## 3. NestJS Module Boundary Rules

1. Never query another module's Drizzle tables/repository directly — call its exported Service interface.
2. Every domain service method receives `ActorContext` (`{ userId, workspaceId, role }`). Never trust `workspaceId` from request body without `WorkspaceGuard` verification.
3. AI Tools must only invoke NestJS Domain Services (validated with Zod); AI must never execute raw SQL or access DB directly.

## 4. Core Business Rules (9 Luật Nghiệp vụ Cốt lõi)

1. **Finance Transaction Types:** `INCOME`, `EXPENSE`, `TRANSFER`. Transfers adjust two account balances and are **excluded** from income/expense totals and budget calculations. Keep Personal wallets separate from Shared funds.
2. **Finance Budget Cycle:** Strictly fixed to the **calendar month** (1st → last day).
3. **Habits Streak:** Support `DAILY` and `WEEKLY_TARGET` / fixed weekdays (rest days never break streaks). Allow **yesterday backfill** in `Asia/Ho_Chi_Minh`.
4. **Shared Habits:** `UNIQUE (habit_id, user_id, log_date)` — each member ticks only their own logs while seeing teammates' streaks side-by-side.
5. **Nutrition Snapshots:** `foods` supports both `100g` and `serving`. Every logged meal item **snapshots** `calories`, `protein`, `carbs`, `fat` into `meal_items` so later food edits never mutate history.
6. **Workspace Module Boundary:** `Nutrition` & `Body Tracking` are **Personal Workspace only**. `Tasks`, `Calendar`, `Habits`, `Finance`, `Notes`, and `AI` work in both Personal and Shared Workspaces.
7. **Tasks ↔ Calendar:** Tasks with `dueDate` render as calendar overlays/chips without duplicating rows. Only explicit **Time-blocking** creates a `calendar_event` linked via `linkedTaskId`.
8. **AI Smart Defaults:** Default to the user's default wallet when unspecified; estimate calories/macros (labeled `AI ước lượng`) for unknown foods; require Tier 2 Confirm Card for transactions `>= 2,000,000 VND`.
9. **Shared Workspace & Deletion:** Leaving a Shared Workspace keeps all shared records intact. Business deletes use **30-day Soft Delete** (`deletedAt`).

## 5. UI/UX, Language & Environment Conventions

- **Code, comments, DB schema, API routes, commit messages:** English.
- **UI:** Vietnamese default with built-in **VI / EN i18n toggle** persisted in `localStorage`.
- **Theme Engine & UI Craft:** **Dreamy Minimalist** design system with **5 pastel palettes** (`pine` default, `coastal`, `cedar`, `slate`, `berry`) × **3 modes** (`system`, `light`, `dark`, instant zero-stutter CSS variable switches via `[data-palette]` + `[data-theme="dark"]`, auto-migrating legacy keys) + **4 live Sky Moods** (`dawn`, `day`, `sunset`, `night` via `[data-sky]`, subtle Topbar ribbon & Dashboard Sky Window with preview toggle) + **synchronized responsive root-`rem` zoom (`90% | 100% | 110%` — Mobile `15 / 16.5 / 18px`, Tablet/Desktop `16.2 / 18 / 19.8px`)** via `data-zoom` (`lifune.zoom`, shortcuts `Ctrl/Cmd + +/-/0`). Features a **Duolingo-style 9-layer modular SVG Character Studio** (`character-avatar.tsx`, `avatar-studio-drawer.tsx`, 6 animated expressions), **Peeking Reminder & Playful Nudge system** (`peeking-reminder-overlay.tsx` replacing the notification bell — right-edge peek on Desktop, above Bottom Tab Bar on Mobile, 5 tones, Quiet Peek DND, gentle Web Audio API SFX), **Living Reactions** tied to real workspace metrics, **Star Jar & Time Capsule** (`star-jar-drawer.tsx`), **Focus Buddy** with procedural rain/brown-noise audio (`focus-buddy-widget.tsx`), and rounded vector **Marten AI** mascot (`marten-mascot.tsx`). Uses local `Be Vietnam Pro` font, **100% `lucide-react` icons (no emojis as UI icons)**, staircase shimmer skeletons, and zero-collision overlays (`<AnchoredPopover />` at `z-[90]`, drawers at `z-[85]`, mobile sheet `z-[80]`, peeking overlay `z-[75]`, Focus Buddy `z-[60]`, command palette `z-[95]`) honoring `prefers-reduced-motion`.
- **Mobile-first (iPhone 12+):** Prioritize `390px–430px` Safari iOS ergonomics (`viewport-fit=cover`, safe-area padding, `100dvh`, `>= 44px` touch targets, `>= 16px` mobile inputs to avoid auto-zoom, fixed 5-tab Bottom Tab Bar + Bottom Sheet).
- **Docs (`docs/`):** Vietnamese.
- **Windows Shell Note:** PowerShell ExecutionPolicy may block `pnpm.ps1` on the local dev machine — always invoke `pnpm.cmd` in PowerShell.
