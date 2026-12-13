---
'@manti-ui/tokens': patch
'@manti-ui/styles': patch
'@manti-ui/react': patch
---

`RadioGroup`: add optional per-item `description` (rendered in `data-part="item-description"` and linked to the radio input via `aria-describedby`), optional per-item decorative `icon` (`data-part="item-icon"`), and a selectable card layout (`layout?: 'list' | 'card'`, default `'list'`, rendered as `data-layout`) with grid columns driven by `--manti-radio-group-columns` and root `style` passthrough. Register the new `radio-group` component tokens (`description-font-size`, `icon-size`, `columns`, `card-gap`, `card-padding-x`, `card-padding-y`, `card-radius`, `card-min-width`) in `componentTokens` of `@manti-ui/tokens`.
