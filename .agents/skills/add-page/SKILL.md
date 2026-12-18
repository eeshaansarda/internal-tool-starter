---
name: add-page
description: Add a new screen to the sidebar with sign-in and role checks.
---

# add-page

1. Create `src/features/<name>/feature.ts` exporting a `FeatureDefinition` (`id`, `title`, `href`, `icon` from lucide-react, `permission`). Add it to `src/features/registry.ts`.
2. Add a permission in `src/lib/permissions.ts` only if the existing ones (`requests:read`, `requests:write`, `users:manage`) do not fit; map it to roles there.
3. Create `src/app/(app)/<name>/page.tsx`. Start with `const user = await pageUser('<permission>', '/<name>')`, then render. Export `metadata` with a title.
4. Keep the page thin: put data reading in `src/features/<name>/server/queries.ts` and UI in `src/features/<name>/ui/`.
5. Use components from `src/components/ui` and theme tokens only.
6. Run `pnpm check`. Fix every message it prints; do not switch rules off.

Example to copy (until the request tracker is removed; afterwards copy your first real feature): `src/features/requests` and `src/app/(app)/requests/page.tsx`.
