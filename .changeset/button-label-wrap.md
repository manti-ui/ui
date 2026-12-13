---
'@manti-ui/tokens': patch
'@manti-ui/styles': patch
'@manti-ui/react': patch
---

Allow `Button` labels to wrap onto centred lines by default (`white-space: normal` with `overflow-wrap: anywhere`) so buttons reflow cleanly at 320px viewports and 200% text size, and add a `noWrap?: boolean` prop (`data-no-wrap="true"`) as the single-line escape hatch. `iconOnly` buttons stay single-line and square, `loading` preserves wrapped width and height, `variant="link"` flows inline with surrounding text, and `--manti-button-padding-y` is exposed and registered in `componentTokens` of `@manti-ui/tokens` for vertical breathing room on wrapped lines.
