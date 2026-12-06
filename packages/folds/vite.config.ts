import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      // Object form so the entry keeps its `index` name while every other
      // preserved module is named after its own source path.
      entry: { index: 'src/index.ts' },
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
