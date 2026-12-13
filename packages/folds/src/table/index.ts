/**
 * Headless data behaviors. Not from Zag.js — Zag has no table machine, so the
 * Data Table is built on TanStack `table-core`, the same headless/agnostic shape
 * (logic-only brain + per-framework adapter). Exposed on its own subpath
 * (`@manti-ui/folds/table`) so apps that do not render DataTable need no
 * `@tanstack/table-core` install.
 */
export * as table from './contract.js';
