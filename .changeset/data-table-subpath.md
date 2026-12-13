---
'@manti-ui/folds': minor
'@manti-ui/react': minor
---

Move `DataTable` out of the `@manti-ui/react` root barrel to `@manti-ui/react/data-table` and move `table` out of the `@manti-ui/folds` root barrel to `@manti-ui/folds/table`. `@tanstack/react-table` and `@tanstack/table-core` are now optional peer dependencies instead of direct dependencies, so apps that do not render `DataTable` install no TanStack package.

Migration: change `import { DataTable } from '@manti-ui/react'` to `import { DataTable } from '@manti-ui/react/data-table'` (and `import { table } from '@manti-ui/folds/table'` if using `@manti-ui/folds` directly), and install `@tanstack/react-table`.
