import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      // Multi-entry: the root package plus standalone subpaths
      // (`@manti-ui/react/shortcut`, `@manti-ui/react/data-table`). Output file
      // names follow the entry keys (`index.js`, `shortcut.js`, `data-table.js`).
      entry: {
        index: 'src/index.ts',
        shortcut: 'src/shortcut/index.ts',
        'data-table': 'src/data-table/index.ts',
      },
      formats: ['es'],
    },
    rollupOptions: {
      // Preserve one output file per source module so the root barrel
      // tree-shakes: with `sideEffects: false`, a consumer bundler drops every
      // component (and its `@zag-js/*` machine) the app never imports.
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
      },
      external: [
        /^react(?:\/.*)?$/,
        /^react-dom(?:\/.*)?$/,
        /^@manti-ui\//,
        /^@zag-js\//,
        /^@tanstack\//,
      ],
    },
  },
});
