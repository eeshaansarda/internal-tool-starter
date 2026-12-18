# Internal tool starter

A Next.js + React app for an internal company tool, built by people who may not be engineers, with any AI coding tool. Strict automatic checks keep the result safe, consistent and easy to hand over.

## Start here

1. Read `PRODUCT.md` (what the tool is for, who uses it, what is in and out of scope) and `DESIGN.md` (colours, type, spacing). `PRODUCT.md` ships as an empty template. If it still holds questions, use the Impeccable skill in `.agents/skills/impeccable` (`/impeccable init`) to interview the person in plain language and write `PRODUCT.md`, then design `DESIGN.md` with it and run `pnpm design`.
2. Read `docs/data.md` (where the data comes from, sample rows, who may see what). Ask the person for anything missing and write the answers there.
3. Pick the matching recipe below before writing code.

The request tracker is a worked example. Copy its shape, then delete it once the first real feature exists:

1. Delete `src/features/requests`, `src/app/(app)/requests`, `src/app/api/requests`, and the `requests` line in `src/features/registry.ts`.
2. Delete `src/server/db/seed.ts` and its import and `if` block in `src/server/db/client.ts`, remove `SEED_EXAMPLE_DATA` from `src/server/env.ts` and `.env.example`, and delete the `request` statement in `src/server/db/schema.ts` (keep `app_user`). This is safe before the first deployment; after it, append a `DROP TABLE IF EXISTS request` statement instead.
3. In `src/lib/permissions.ts` drop the `requests:*` permissions when no feature uses them.
4. Delete the example's own test `tests/e2e/requests.spec.ts`, and remove the `/requests` entries from the screens list in `tests/e2e/accessibility.spec.ts`. Replace them with tests for your first real feature.
5. In each recipe's "Example to copy" line, replace the request tracker with your first real feature.

The only tests you may delete are the example's own; the sign-in tests do not depend on the example.

The home page sends people to the first feature they may open.

## Recipes

Each recipe is a short checklist in `.agents/skills/<name>/SKILL.md`.

- `add-page`: a new screen in the sidebar, with sign-in and role checks.
- `add-table`: a sortable, filterable table of rows.
- `add-form`: a validated form that saves through a server action.
- `connect-data`: read from a company system over HTTP, or from the database.

## Commands

- `pnpm dev`: run the tool at http://localhost:3000 with a fake admin user and a local database.
- `pnpm check`: design lint, types, lint rules, formatting, unit tests, unused-code scan. Work is done only when this passes.
- `pnpm verify`: `pnpm check`, then a production build and browser tests.
- `pnpm format`: fix formatting.
- `pnpm design`: regenerate `src/styles/theme.css` from `DESIGN.md`.

## Where things live

- `src/app`: routes only. Pages are thin; they check access and compose feature code.
- `src/features/<name>`: one folder per feature (`schema.ts`, `actions.ts`, `server/`, `ui/`, `feature.ts`). Register it in `src/features/registry.ts`. Features never import each other; shared code goes in `src/lib`, `src/components` or `src/server`.
- `src/components/ui`: shared building blocks (buttons, inputs, tables). Use these, not another UI library.
- `src/server`: code that runs only on the server (database, sign-in, environment). Never import it from `ui/` files.
- `src/platform`: the only place for `useEffect`, timers and animation frames. Add a small hook here and use it.
- `src/lib`: code safe for both server and browser (permissions, helpers).
- `design/presets`: ready-made design languages; `pnpm design --preset <name>` switches.

## Rules the checks enforce

- No code comments. Put the reasoning in the commit message or `docs/`.
- Colours come from `DESIGN.md` through theme tokens (`bg-primary`, `text-muted-foreground`), never `bg-blue-500`, `fill="#8884d8"` or a palette constant.
- Settings are read through `readEnv()` in `src/server/env.ts` only, never `process.env`.
- A lint error message names the fix. Follow it; do not switch the rule off. A switch-off needs a written reason and a person's approval.

## Rules no tool checks (you must follow them)

- Every server action and API route calls `requirePermission(...)` first and validates input with zod.
- Never write a key into code. Add each new setting to `src/server/env.ts` and `.env.example`.
- Change the database only by appending to `MIGRATIONS` in `src/server/db/schema.ts` (`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`); never edit a statement already there.
- Do not add a package without telling the person why.
- Never weaken a check, skip hooks, or delete a test to get green (except the example's own tests, see above). Never commit `.env*` files or real data.
- Build nothing outside the scope written in `PRODUCT.md` without asking the person.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
