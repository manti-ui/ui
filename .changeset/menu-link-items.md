---
'@manti-ui/styles': patch
'@manti-ui/react': patch
---

`Menu` and `ContextMenu` action items now support navigation links via `href`, `target`, and `rel` for plain `<a>` roots and polymorphic `as` (from `PolymorphicProps`) for router `Link` components such as React Router and Next.js. Link items keep `role="menuitem"`, highlight, typeahead, identical styling (`text-decoration: none` in `menu.css`), and unmodified middle-click / Cmd-click / Ctrl-click new-tab behavior while blocking navigation when disabled. Wired Zag's `navigate` machine option (and exposed an optional `navigate` prop on `Menu` and `ContextMenu`) so keyboard `Enter` follows the link and closes the menu.
