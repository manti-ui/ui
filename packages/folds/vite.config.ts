import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      // Multi-entry: the root package plus the standalone `@manti-ui/folds/table`
      // subpath (keeps optional `@tanstack/table-core` off the root barrel).
      entry: {
        index: 'src/index.ts',
        table: 'src/table/index.ts',
      },
      formats: ['es'],
    },
    rollupOptions: {
      // Preserve one output file per source module so the root barrel
      // tree-shakes: with `sideEffects: false`, a consumer bundler drops every
      // machine re-export (and its `@zag-js/*` package) the app never imports.
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
      },
      external: [/^@zag-js\//, /^@tanstack\//],
    },
  },
});
