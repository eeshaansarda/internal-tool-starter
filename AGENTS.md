# Internal tool starter

A Next.js + React app for an internal company tool, built by people who may not be engineers, with any AI coding tool. Strict automatic checks keep the result safe, consistent and easy to hand over.

## Start here

1. Read `PRODUCT.md` (what the tool is for, who uses it, what is in and out of scope) and `DESIGN.md` (colours, type, spacing). If either is blank or still holds placeholder text, interview the person in plain language, fill it in with them, and run `pnpm design` after changing `DESIGN.md`.
2. Read `docs/data.md` (where the data comes from, sample rows, who may see what). Ask the person for anything missing and write the answers there.
3. Pick the matching recipe below before writing code.

The request tracker under `src/features/requests` is a worked example. Copy its shape, then delete it once the first real feature exists (remove it from `src/features/registry.ts`, its pages under `src/app/(app)/requests`, and its tests).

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
- Colours and spacing come from `DESIGN.md` through theme tokens (`bg-primary`, `text-muted-foreground`), never `bg-blue-500` or `#ff0000`.
- Every action and API route calls `requirePermission(...)` first and validates input with zod.
- Secrets and settings are read in `src/server/env.ts` only; never write a key into code. `.env.example` lists each setting.
- A lint error message names the fix. Follow it; do not switch the rule off. A switch-off needs a written reason and a person's approval.
- Do not add a package without telling the person why.

## Never

- Weaken a check, skip hooks, or delete a test to get green.
- Commit `.env*` files or real data.
- Build anything outside the scope written in `PRODUCT.md` without asking the person.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
