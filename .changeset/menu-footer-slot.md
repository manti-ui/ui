---
'@manti-ui/styles': patch
'@manti-ui/react': patch
---

`Menu` and `ContextMenu` now accept a `footer?: ReactNode` prop for non-command content such as an inline theme `SegmentedControl`. The footer renders inside the same floating panel (`[data-part="content"]`) but outside the `role="menu"` list (`[data-part="list"]`), keeping arrow-key navigation and typeahead strictly on commands while Tab moves into the footer, interactions inside the footer keep the menu open, and Escape or an outside press still closes the panel and restores focus. Spacing and the edge-to-edge top divider on `[data-part="footer"]` use existing menu component tokens and semantic tokens in `menu.css`.
