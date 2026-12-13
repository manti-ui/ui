# @manti-ui/react

React components for Manti UI.

## Install

```bash
npm install @manti-ui/react @manti-ui/styles
```

`@manti-ui/styles` is a peer dependency. Import the stylesheet once, then import
components from the package root (preserved ES modules with
`"sideEffects": false`, so unused components tree-shake):

```tsx
import '@manti-ui/styles/index.css';
import { Button } from '@manti-ui/react';

export function App() {
  return <Button variant="primary">Save</Button>;
}
```

For smaller CSS bundles, import `@manti-ui/styles/base.css` once before any
component entry, followed by only the stylesheets you render:

```tsx
import '@manti-ui/styles/base.css';
import '@manti-ui/styles/components/button.css';
import { Button } from '@manti-ui/react';
```

Use `data-theme="light"` or `data-theme="dark"` on an ancestor to choose a
theme.

## DataTable

`DataTable` ships on its own subpath so applications that do not use it install
no TanStack dependency. Install the optional peer `@tanstack/react-table` first:

```bash
npm install @tanstack/react-table
```

```tsx
import { DataTable } from '@manti-ui/react/data-table';
import type { DataTableColumn } from '@manti-ui/react/data-table';
```

## Tailwind v4

```css
@import '@manti-ui/styles/tailwind.css';
@import 'tailwindcss';
```

Keep the Manti import first.

## More

- [Documentation](https://manti.design)
- [Components](https://manti.design/components)
- [Integration guide](https://manti.design/guides/integration)
- [Styling](https://manti.design/guides/plain-css)
- [MIT license](https://github.com/manti-ui/ui/blob/main/LICENSE)
