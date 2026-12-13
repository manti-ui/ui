import { basename, resolve } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';

import { defineConfig, type Plugin } from 'vite';

// Target evergreen browsers that support `light-dark()`, CSS nesting, and
// `color-mix()` natively, so Lightning CSS preserves them instead of emitting a
// `prefers-color-scheme`-only polyfill that would ignore manual `data-theme`
// overrides.
const evergreen = {
  chrome: 123 << 16,
  edge: 123 << 16,
  firefox: 120 << 16,
  safari: (17 << 16) | (5 << 8),
};

// Shipped verbatim, outside the library bundle: `reset.css` (built from
// `src/reset-global.css`) as the opt-in global reset, `tokens.css` so headless
// consumers can pull the token vocabulary alone, the Tailwind entries because
// `@theme` must survive untouched for the consumer's Tailwind v4 pipeline
// (Lightning CSS would not preserve it), and the generated preset themes
// because each is its own opt-in entry point.
// Each entry is `[source under src/, emitted file name]`.
const standaloneCss: Array<[string, string]> = [
  ['reset-global.css', 'reset.css'],
  ...[
    'tokens.css',
    'tailwind.css',
    'tailwind-theme.css',
    'themes.css',
    ...readdirSync(resolve(import.meta.dirname, 'src/themes'))
      .filter((file) => file.endsWith('.css'))
      .map((file) => `themes/${file}`),
  ].map((file): [string, string] => [file, file]),
];

function emitStandaloneCss(): Plugin {
  return {
    name: 'manti:emit-standalone-css',
    generateBundle() {
      for (const [sourceName, fileName] of standaloneCss) {
        this.emitFile({
          type: 'asset',
          fileName,
          source: readFileSync(
            resolve(import.meta.dirname, 'src', sourceName),
            'utf8',
          ),
        });
      }
    },
  };
}

const componentEntries = Object.fromEntries(
  readdirSync(resolve(import.meta.dirname, 'src/components'))
    .filter((file) => file.endsWith('.css'))
    .sort()
    .map((file) => [
      `components/${basename(file, '.css')}`,
      resolve(import.meta.dirname, 'src/components', file),
    ]),
);

export default defineConfig({
  plugins: [emitStandaloneCss()],
  css: {
    transformer: 'lightningcss',
    lightningcss: {
      targets: evergreen,
    },
  },
  build: {
    // Must mirror the evergreen set above: the lightningcss minify step derives
    // its prefixing targets from cssTarget. Chrome-only would strip the
    // `-webkit-backdrop-filter` Safari ≤17 needs for the translucent surfaces.
    // safari17.5 keeps that prefix AND still preserves `light-dark()` (supported
    // from 17.5), so the documented theming behavior is unaffected.
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    cssCodeSplit: true,
    cssMinify: 'lightningcss',
    lib: {
      entry: resolve(import.meta.dirname, 'src/lib-entry.ts'),
      fileName: 'index',
      formats: ['es'],
    },
    rollupOptions: {
      external: ['@manti-ui/tokens'],
      input: {
        index: resolve(import.meta.dirname, 'src/lib-entry.ts'),
        base: resolve(import.meta.dirname, 'src/base-entry.css'),
        ...componentEntries,
      },
      output: {
        assetFileNames: '[name][extname]',
      },
    },
  },
});
