---
'@manti-ui/tokens': patch
'@manti-ui/styles': patch
'@manti-ui/react': patch
---

`Menu` and `ContextMenu` now open a radio menu at its checked option and scroll that row into view on both keyboard and pointer opens, without Zag's keyboard first-item highlight overwriting it. Both components also accept `highlightedValue`, `defaultHighlightedValue`, and `onHighlightChange(value: string | null)` (any consumer-supplied value wins over the checked-radio default), and `menu.css` adds the `--manti-menu-max-height` component token (`18rem`) with vertical panel scrolling so long radio menus scroll cleanly.
