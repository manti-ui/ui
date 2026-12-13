---
'@manti-ui/tokens': patch
'@manti-ui/styles': patch
---

Route the `primary` variant, `--manti-accent-fill`, and `--manti-selection-bg` through a public 12-step `--manti-accent-1`…`--manti-accent-12` alias ramp and `--manti-accent-ink`. `@manti-ui/tokens` exports `accentTokens` and `MantiAccentToken` (defaulting to `--manti-tomato-1`…`12` and `var(--manti-ink-light)` via `radixInk`). `@manti-ui/styles` generates those defaults in `tokens.css`, points `[data-variant='primary']`, `--manti-accent-fill` (`var(--manti-accent-9)`), and `--manti-selection-bg` (`var(--manti-accent-5)`) at them, and generates shipped presets as `--manti-accent-*` values instead of `[data-variant='primary']` blocks. Without an override, default and preset colors are unchanged.
