---
'@manti-ui/tokens': patch
'@manti-ui/styles': patch
'@manti-ui/react': patch
'@manti-ui/oklava': patch
---

Add a Button-only `xs` size (`--manti-control-height-xs: 1.5rem`, exposed in `@manti-ui/tokens`, regenerated into `@manti-ui/styles`, mirrored in Oklava density output and the Tailwind bridge, and resolved through a button-scoped `xs` block in `size.css`) and centre `iconOnly` buttons reliably on both axes at `xs`, `sm`, `md`, and `lg` via explicit square dimensions, grid centering on `[data-part='label']`, and `line-height: var(--manti-leading-none)`.
