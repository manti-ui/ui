---
'@manti-ui/styles': minor
---

Ship `@manti-ui/styles/base.css` and one per-component CSS entry at `@manti-ui/styles/components/<name>.css` for every component stylesheet. Applications that render a subset of Manti components can import `base.css` once (layer order, scoped reset, tokens, page defaults, shared size channel, control defaults, and motion tiers) followed by only the component entries they use; each component entry declares the same `@layer` order as `index.css` and pulls in any shared component partials it depends on without bundling tokens, base, or reset sheets. `@manti-ui/styles/index.css` and `@manti-ui/styles/reset.css` are unchanged.
