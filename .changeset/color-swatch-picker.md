---
'@manti-ui/react': minor
'@manti-ui/styles': minor
'@manti-ui/tokens': minor
---

Add `ColorSwatchPicker`, a single-select listbox of `ColorSwatch` options on the Zag listbox machine. `layout="grid"` (with `columns`) moves in two dimensions and `layout="stack"` runs horizontally or vertically; arrow keys move, Space or Enter selects, and typing a color name moves to it. Nothing is selected without a `value` or `defaultValue`. The selected cue is two rings in contrasting neutrals, drawn with borders only, and forced colors draw them in `Highlight` and `CanvasText`. Adds the `--manti-color-swatch-picker-gap`, `-radius`, `-ring-width`, `-ring-inner-width`, `-label-gap`, `-label-font-size`, `-label-font-weight` and `-label-line-height` component tokens and the `--manti-opacity-disabled` semantic token.
