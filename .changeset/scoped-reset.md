---
'@manti-ui/styles': minor
---

Manti's CSS no longer restyles the application's own markup. The reset in `index.css` now matches only Manti's parts and what renders inside them (`:where([data-scope], [data-scope] *)`), so a non-Manti `<canvas>`, `<img>`, `<svg>`, heading, link or button keeps its browser defaults. The page defaults in `base.css` (background, ambient mesh, text color, font, text rendering) apply only through `.manti-app`, with no bare `body` rule, and the selection color is scoped to Manti's parts and the `.manti-app` subtree.

**Migration:**

- To keep the global reset on every element, import the new opt-in entry after `index.css`:

  ```ts
  import '@manti-ui/styles/index.css';
  import '@manti-ui/styles/reset.css';
  ```

- To keep Manti's page background, font and selection color, add `.manti-app` to the app shell, for example `<body class="manti-app">`.
