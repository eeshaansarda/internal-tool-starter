# Internal tool starter

A starting point for internal company tools (dashboards, trackers, admin screens) that you build by talking to an AI coding tool. It already has sign-in, a database, a design system and strict automatic checks, so the AI's work stays safe and tidy even if you are not an engineer.

It works with any AI coding tool that reads `AGENTS.md` (Claude Code, Codex, Cursor, Copilot and others).

## Set up in five steps

1. Install [Node.js 24 or newer](https://nodejs.org) and [pnpm](https://pnpm.io/installation).
2. Copy this repository (use "Use this template" on GitHub, or clone it) and open the folder in your AI tool.
3. Run `pnpm install`, then `pnpm dev` and open http://localhost:3000. You are signed in as a fake admin and the app uses a local database; nothing needs setting up.
4. Tell your AI tool: "Read AGENTS.md and interview me about the tool I want." It asks about a dozen plain questions in three rounds and fills in `PRODUCT.md` (what the tool is for and its scope), `docs/data.md` (your data) and, from a choice of two looks, `DESIGN.md`.
5. Ask for features one at a time. The AI follows the recipes in `.agents/skills`, and `pnpm check` must pass before work counts as done.

## Commands

| Command               | What it does                                                              |
| --------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`            | Run the tool locally                                                      |
| `pnpm check`          | Fast checks: design, types, lint rules, formatting, tests, unused code    |
| `pnpm verify`         | Everything in `check`, plus a production build and browser tests          |
| `pnpm design`         | Rebuild the theme after editing `DESIGN.md` (`--preset forest` to switch) |
| `pnpm format`         | Fix formatting                                                            |
| `pnpm remove-example` | Delete the example request tracker once your first real feature exists    |

## Design languages

`DESIGN.md` is the single source of colours, type and spacing. Two presets ship in `design/presets`: `neutral` (dense, blue) and `forest` (roomy, green). Your AI tool shows you both and runs `pnpm design --preset <name>` for the one you pick. If neither fits, it edits the colours in `DESIGN.md` from your words and runs `pnpm design`. The bundled [Impeccable](https://impeccable.style) skill is optional polish for later; its live design pages open a browser and need you to click, and some of its tools download a helper program into your home folder.

## Scope

`PRODUCT.md` starts as an empty template; your AI tool fills it in through the interview in `AGENTS.md`. It records what the tool does, what it does not do and who may use it. Agents read it first and ask before building outside it.

## Sign-in

In production, people sign in with your company's OpenID Connect provider (Google, Microsoft Entra, Auth0 or similar) through Better Auth. Set these in your host's environment (see `.env.example`):

- `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`: from your identity provider. Its redirect address is `<BETTER_AUTH_URL>/api/auth/callback/oidc`. For Microsoft Entra ID, add the optional `verified_primary_email` claim to the ID token in the app registration, because Entra does not send `email_verified`.
- `BETTER_AUTH_URL` (the public address) and `BETTER_AUTH_SECRET` (a long random string).
- `ALLOWED_EMAIL_DOMAINS`: comma-separated company domains. Only verified emails on these domains get in.
- `INITIAL_ADMIN_EMAILS`: who becomes admin on first sign-in. Everyone else starts with no access until an admin grants a role (viewer, editor, admin) on the users page.
- `DEFAULT_VIEWER_ACCESS`: optional, off by default. Set it to `true` to give everyone on an allowed domain the viewer role the first time they sign in, so they can look but not change anything. It never lowers an admin and does not change people who have already signed in.
- `DATABASE_URL`: a Postgres address. Without it the app uses a local embedded database, which is for trying things out.

The server decides access on every request. Signed-out calls get 401; signed-in people without the right role get 403.

## Deploy

- Vercel: import the repository and set the environment variables above, including `DATABASE_URL`.
- Any Docker host: `docker build -t my-tool .` then `docker run -p 3000:3000 --env-file .env my-tool`. Settings are read when the container starts.

## What the checks enforce

Strict types, accessibility lint, no code comments, no hard-coded colours, effects and timers only in `src/platform`, features that never import each other, and server code kept apart from browser code. Each rule's error message says how to fix it.

## Licence

MIT, see `LICENSE`. The bundled Impeccable skill in `.agents/skills/impeccable` keeps its own Apache-2.0 licence, included in its folder, together with the MIT notice for the screenshot library it bundles.
