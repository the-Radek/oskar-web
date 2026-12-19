# oskar-web

Next.js (App Router, TS) site for Tábor Oskar summer camp. MUI, Prisma+Postgres, Auth.js (Google only), iron-session, Zod.

## Map

- `src/app/` — routes. Per-route files: `page.tsx`, `metadata.json` (`{title}`, imported in `src/app/routes.ts` for nav labels), `page.module.css`, `page.assets.ts` (re-exports from `src/assets`), `page.config.json` (page copy/data, edited by non-devs or harvester).
- `src/assets/` — images imported in code (`import x from '@/assets/...'`). `public/` is for filesystem-served static files (harvested gallery, logos, docs).
- `src/components/` — all custom components. Strict `<kebab>.<role>.ext` pattern, route-agnostic only (route-bound code lives in `src/app/<route>/`), see `.claude/components.md`. New component: scaffold steps in `.claude/components.md`.
- `src/lib/data/` — Prisma access per model (`image/`, `post/`: one file per result shape, e.g. `post.ts` one, `posts.ts` list, `thumbs.ts` with blur; `shared.ts` has `visible`/`serialize`; server only) and the plain DTO types they return (`<model>/types.ts`, safe to import from client code). Called from server components, route handlers and route-local `actions.ts` (`'use server'`, which validate untrusted input with `src/lib/validators/`; one per route folder, promote to a shared parent on second consumer, never put the directive on `lib/data`; only async exports, constants go in `constants.ts`).
- `src/lib/session/` — iron-session wrapper (`getSession`), separate from Auth.js session. Currently unused (nothing imports it) — confirm still needed before building on it.
- `src/lib/utilities/` — `loadSecret(envVar)` reads a docker-secret file path from env; `postgresUrl()` builds the DB URL from env+secret.
- `src/lib/validators/` — one Zod schema file per entity (`PostSchema`, `ImageSchema`, `dateSchema`).
- `src/theme/` — MUI theme. `classic.ts` is the active theme (exports `themeColor`); extend MUI's `Palette`/`FabPropsColorOverrides` in `types.d.ts` when adding palette keys.
- `harvester/` — Python scraper pulling content from the old Oskar site into DB/`public/galerie`. Details: `harvester/CLAUDE.md`.
- `secrets/` — untracked, one-value-per-file docker secrets (db password, auth secret, google secret). Read via `loadSecret`, never `process.env` directly for these.
- `wiki/` — human docs: setup, env, db/migrations, guides, libs.
- `docs/features/<YYYY-MM-DD>-<name>/` — per-change work docs: `intent.md`, `plan.md`, `spec-changes.md` (sdlc). Long-term `SPEC.md` lives in the module folder.
- `.claude/` — agent-facing docs + skills (this file expands here, not inline).

## Conventions

- Path aliases: `@/*` → `src/*`, `@/prisma/*` → `prisma/generated/*` (generated Prisma client, not hand-edited).
- `'use client'` only when a component actually needs hooks/browser APIs; default server component.
- Auth check pattern: `auth()` from `src/lib/auth.ts` + `session.user.role !== Role.ADMIN` (`Role` from `@/prisma/enums`) — see `src/app/api/post/new/route.ts`.
- Prettier: singleQuote, printWidth 100. Lint: `next/core-web-vitals` + `next/typescript`, unused-vars is a warning only.
- No comments unless behavior is genuinely non-obvious, then say why not what. Simple and readable beats clever: clear names, small single-job functions/hooks. Keep it DRY; prefer existing helpers over new abstractions.
- Be brief, no padding. Caveman style in agent-only files (CLAUDE.md, `.claude/`, skills). Exceptions: chat = clear short sentences; code comments = plain descriptive sentences, as short as possible without losing exact meaning.
- Prefer best practice over current project setup; say so when diverging from convention.

## Working style

- Unclear or several readings: state the assumption or ask, don't pick silently.
- Surgical: touch only what the task needs, match surrounding style. Adjacent issue or dead code: one line, don't fix.
- New feature/design: first look for reuse, in order: does it need to exist, is it already in the repo (helper, component, hook), does an installed dep (MUI, Next, Prisma, Zod) or the platform cover it. Say what was checked. Only then write the minimum.
- No speculative features, abstractions or config.
- Define how to verify (`tsc`, `eslint`, test, repro) and run it after the change.
- Non-trivial design: ask all currently independent questions per round, each with recommended answer, until branches resolved. Then wait for go. Small choice: recommendation + main tradeoff.

## Git / worktrees

- User names branch (e.g. `wt module/gallery`) → work on that branch, no new branch.
- Own branch needed → `<user>/agent/<topic>` (`<user>` = user's first name lowercase, e.g. `radek/agent/year-picker`), never tool default `worktree-*`. Harness worktree tool can't name branch → `git worktree add -b <user>/agent/<topic> .claude/worktrees/<topic> <base>`, then enter by path.
- Local only: commit + merge locally into target branch (`--ff-only` preferred). No push, no PR unless user asks.
- Stay in worktree across small follow-ups. Leave only when needed (e.g. git in main checkout for merge).
- Cleanup (remove worktree + agent branch) only when work done and cleanup expected. Never remove worktree something runs from (dev server sync).
- Lean history while unpushed: work later undone → reset/drop the commit, no revert pair. Small follow-up fix → amend/fixup into the commit it belongs to, no new commit. Pushed → no rewrite.

## Commands

- `docker compose up` — db (Postgres) + adminer (:8080), then `npm run dev`.
- `npm run migrate <name>` — prisma migrate dev + patches `SERIAL`→`GENERATED BY DEFAULT AS IDENTITY` (see `migrate.mjs`) + deploy + generate. Prefer this over raw `prisma migrate dev`.
- `npm run lint`, `tsc` for typecheck, `npm test` / `npm run coverage` for unit tests (Vitest). See `.claude/testing.md`.

## Details

- Component file pattern: `.claude/components.md`
- Testing setup and conventions: `.claude/testing.md`
- Sandbox/host limits, `node_modules`, concurrent edits: `.claude/environment.md`
- Harvester tool: `harvester/CLAUDE.md`
- Setup/env/db/libs for humans: `wiki/`
