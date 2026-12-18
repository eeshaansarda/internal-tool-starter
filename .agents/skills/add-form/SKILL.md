---
name: add-form
description: Add a validated form that saves through a server action.
---

# add-form

1. Write the zod schema in `src/features/<name>/schema.ts`; it is the single source of truth for fields and messages.
2. Write the server action in `src/features/<name>/actions.ts`: `requirePermission('<x>:write')` first, then `schema.parse(input)`, then save, then `revalidatePath`.
3. If the form needs a new column, append `ALTER TABLE <table> ADD COLUMN IF NOT EXISTS ...` to `MIGRATIONS` in `src/server/db/schema.ts`; never edit a shipped statement.
4. Build `ui/<name>-form.tsx` with `react-hook-form` and `zodResolver`. Every field has a `Label` with `htmlFor`.
5. Show field errors beside the field and a failure message for the action.
6. Run `pnpm check`.

Example to copy (until the request tracker is removed; afterwards copy your first real feature): `src/features/requests/ui/request-form.tsx` and `actions.ts`.
