# Internal tool starter

A Next.js + React app for an internal company tool, built by people who may not be engineers, with any AI coding tool. Strict automatic checks keep the result safe, consistent and easy to hand over.

## Start here

1. Read `PRODUCT.md` (what the tool is for, who uses it, what is in and out of scope), `DESIGN.md` (colours, type, spacing) and `docs/data.md` (where the data comes from, sample rows, who may see what). `PRODUCT.md` ships as an empty template and `docs/data.md` as questions. If either still holds questions, run the interview below before writing any code.
2. Pick the matching recipe below before writing code.

## Interview

Use this interview, not the Impeccable interview (Impeccable stops after three questions and this tool needs about twelve answers). Talk to the person in plain words: no jargon, no "OIDC", "role" or "schema" unless they use it first. Ask one round at a time, at most four questions per round, and wait for the answers. Where they do not know, write "undecided" and carry on.

Round 1, the tool (writes `PRODUCT.md`):

1. What should the tool help people do, in a sentence or two?
2. Who will use it, and in what situation (at a desk, on a phone, once a week or all day)?
3. What must it not do? Name anything that should stay out of the first version.
4. How will you know it works?

Round 2, the data (writes `docs/data.md`):

1. Where does the information live today (a spreadsheet, a company system, a database, a form)? Who owns it?
2. Can you give three to five example rows, invented or with names removed?
3. Which fields are private and should only some people see?
4. Does the tool only show information, or may people add and change it?

Round 3, access (writes `PRODUCT.md` under Scope and the setting names in `.env.example`; never write real keys):

1. Which company email addresses should be allowed in (the part after the @)?
2. Who should be the first administrator?
3. Should everyone at the company be able to look, or only people you choose? If everyone, set `DEFAULT_VIEWER_ACCESS=true`; otherwise people start with no access until an administrator grants it.
4. Who may add or change things?

Finish by choosing the look: show the two presets in `design/presets` in one line each (`neutral`: dense and blue; `forest`: roomy and green), ask which they prefer, and run `pnpm design --preset <name>`. Only if neither fits, edit the colours in `DESIGN.md` from their words (for example their brand colour) and run `pnpm design`. The Impeccable skill is optional polish for later; do not start its interview or its live design pages, which need a person clicking in a browser.

The request tracker is a worked example. Copy its shape, then run `pnpm remove-example` once the first real feature exists. It deletes the example's code, seed data, database statement, permissions, tests and recipe references, then fails and lists any place that still mentions it. Run `pnpm format` and `pnpm check` afterwards. `pnpm check` also fails if the example is half removed. By hand, the same removal is:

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
- `pnpm remove-example`: delete the request tracker example (see above).
- `pnpm migrations:lock`: after a deployment, record the database statements shipped so far; the tests then reject any edit to them.
- `pnpm check`: design lint, types, lint rules, formatting, unit tests, unused-code scan. Work is done only when this passes.
- `pnpm verify`: `pnpm check`, then a production build and browser tests.
- `pnpm format`: fix formatting.
- `pnpm design`: regenerate `src/styles/theme.css` from `DESIGN.md`.

## Where things live

- `src/app`: routes only. Pages are thin; they check access and compose feature code.
- `src/features/<name>`: one folder per feature (`schema.ts`, `actions.ts`, `server/`, `ui/`, `feature.ts`). Register it in `src/features/registry.ts`. Features never import each other; shared code goes in `src/lib`, `src/components` or `src/server`.
- `src/components/ui`: shared building blocks (buttons, inputs, tables). Use these, not another UI library.
- `src/server`: code that runs only on the server (database, sign-in, environment). Never import it from `ui/` files.
- `src/platform`: the only place for `useEffect`, timers and animation frames, and for `useReactTable` (use `useSortableTable`). Add a small hook here and use it.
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
- Change the database only by appending to `MIGRATIONS` in `src/server/db/schema.ts` (`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`); never edit a statement already there. A test rejects any other form and any edit to a locked statement.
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
