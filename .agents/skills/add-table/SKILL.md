---
name: add-table
description: Show rows in a sortable, filterable table.
---

# add-table

1. Define the row shape and a zod schema in `src/features/<name>/schema.ts`.
2. Write the query in `src/features/<name>/server/queries.ts` (parameterised SQL through `getDb()`, no string-built SQL).
3. Build `ui/<name>-table.tsx` with `@tanstack/react-table` and `src/components/ui/table`. Keep filters in the URL like `ui/requests-filters.tsx`.
4. Fetch rows in the page (server component) and pass them as props.
5. Handle the empty state with a plain sentence.
6. Run `pnpm check`.

Example to copy (until the request tracker is removed; afterwards copy your first real feature): `src/features/requests/ui/requests-table.tsx`.
