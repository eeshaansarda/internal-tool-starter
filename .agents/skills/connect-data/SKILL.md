---
name: connect-data
description: Read data from a company system over HTTP or from the database.
---

# connect-data

1. Ask the person which system, what fields, and who may see them; record the answers in `docs/data.md`.
2. Put credentials in `.env.example` (name only) and read them through `src/server/env.ts`. Never write keys in code.
3. For HTTP: create `src/server/http.ts`, the only file allowed to call `fetch`. Add a timeout, check `response.ok`, and parse the body with a zod schema.
4. For the database: use `getDb().query(sql, params)` from `src/server/db`; add tables to `src/server/db/schema.ts`.
5. Call the data only from `src/features/<name>/server/`, behind `requirePermission`.
6. Add a few sample rows to `docs/data.md` and use them in tests; no real data in the repo.
7. Run `pnpm check`.
