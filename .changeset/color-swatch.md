---
'@manti-ui/react': minor
'@manti-ui/styles': minor
'@manti-ui/tokens': minor
---

Add `ColorSwatch`, a named color swatch: `role="img"` with `aria-roledescription="color swatch"` and the color's name from `getColorName` (or `colorName`), with a consumer `aria-label` spoken in front as context. Its edge uses the new `--manti-border-contrast` role, gated at 3:1 against the neutral surfaces, and forced-colors mode keeps the real fill with a `CanvasText` edge. Adds the `--manti-color-swatch-size`, `-radius` and `-border-width` component tokens and the `--manti-border-width` semantic token.
