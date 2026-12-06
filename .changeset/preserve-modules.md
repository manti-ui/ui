---
'@manti-ui/folds': patch
'@manti-ui/react': patch
---

Build `@manti-ui/react` and `@manti-ui/folds` as preserved modules: `dist/` now holds one JS file per source module and `dist/index.js` re-exports from them, so a consumer bundler tree-shakes the root barrel. `import { Kbd } from '@manti-ui/react'` drops from about 23 KB gzip to under 1 KB, and a component pulls in only the `@zag-js/*` machine it uses. The public exports and the `@manti-ui/react/shortcut` entry are unchanged.
