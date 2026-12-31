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

- **ADR-001:** Open public personal life management app with a **Friends system** (`@username` & 6-char friend code; Family/Group Workspace switcher removed).
- **ADR-002:** `pnpm` + Turborepo monorepo: `apps/web` (Next.js 15 App Router, React 19, Tailwind CSS v4), `apps/api` (NestJS 11 Modular Monolith, Fastify adapter), `packages/shared` (Zod schemas, enums, shared types).
- **ADR-003:** PostgreSQL 16 + **Drizzle ORM** + `UUIDv7` primary keys + `BIGINT` VND amounts + `TIMESTAMPTZ` UTC. Enforce strict per-user scoping on personal records plus explicit friendship/privacy checks on social endpoints.
- **ADR-004:** **`pg-boss` + `@nestjs/schedule`** inside the NestJS process for v1. **Do NOT add Redis/BullMQ.**
- **ADR-005:** Self-hosted NestJS Auth (`Argon2id` + JWT 15m + DB-backed Refresh Token Rotation 30d + Google Sign-In) with **open public registration**, `@username`, friend codes, email verification, and rate limiting.
- **ADR-006:** **Opt-in Free/Busy** between accepted **Friends**: strip 100% of personal event titles/descriptions before exposing busy blocks to friends or LLMs.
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
- **Theme Engine & UI Craft:** **Dreamy Minimalist** design system with **5 pastel palettes** (`pine` default, `coastal`, `cedar`, `slate`, `berry`) × **3 modes** (`system`, `light`, `dark`, instant zero-stutter CSS variable switches) + **4 live Sky Moods** (`dawn`, `day`, `sunset`, `night` via `[data-sky]`) + **synchronized responsive root-`rem` zoom (`90% | 100% | 110%`)**. Uses **Verune-style connected `FolderTabs`/`VerticalFolderTabsCard` (`sliding-tabs.tsx` with `12×13` concave SVG fillets)**, **`layoutId` spring-gliding pastel sidebar nav** (`3px` left accent bar + gradient group dividers), `.page-enter` GPU transitions, **Duolingo-style 9-layer modular SVG Character Studio**, **Peeking Reminder & Playful Nudge**, **Friends list & Privacy controls (`/friends`)**, **Open Auth pages (`/login`, `/register`)**, **Living Reactions**, **Star Jar & Time Capsule**, **3-state Immersive Focus Room (`pill | card | fullscreen` with 4 animated venues: Coffee Shop, Sunset Library, Starry Window, Pine Cabin + Solo/Friends mode + procedural Web Audio soundscapes)**, and vector **Marten AI**. Local `Be Vietnam Pro` font, **100% `lucide-react` icons**, staircase shimmer skeletons, honoring `prefers-reduced-motion`.
- **Mobile-first (iPhone 12+):** Prioritize `390px–430px` Safari iOS ergonomics (`viewport-fit=cover`, safe-area padding, `100dvh`, `>= 44px` touch targets, `>= 16px` mobile inputs to avoid auto-zoom, fixed 5-tab Bottom Tab Bar + Bottom Sheet).
- **Docs (`docs/`):** Vietnamese.
- **Windows Shell Note:** PowerShell ExecutionPolicy may block `pnpm.ps1` on the local dev machine — always invoke `pnpm.cmd` in PowerShell.
