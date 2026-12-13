const reactPeers = ['react', 'react-dom', 'react/jsx-runtime'];

// Disable tsconfig `paths` so esbuild resolves `@manti-ui/*` through built
// `dist/` package exports instead of workspace `src/` files.
const esbuildOptions = (config) => ({
  ...config,
  format: 'esm',
  conditions: ['browser', 'module', 'import', 'default'],
  tsconfigRaw: '{}',
});

const jsEntry = (name, path, limit) => ({
  name,
  path,
  limit,
  gzip: true,
  ignore: reactPeers,
  modifyEsbuildConfig: esbuildOptions,
});

const cssEntry = (name, path, limit) => ({
  name,
  path,
  limit,
  gzip: true,
  modifyEsbuildConfig: esbuildOptions,
});

export default [
  jsEntry('@manti-ui/react { Kbd }', 'scripts/size-fixtures/kbd.js', '440 B'),
  jsEntry(
    '@manti-ui/react { Button }',
    'scripts/size-fixtures/button.js',
    '1.06 kB',
  ),
  jsEntry(
    '@manti-ui/react { Select }',
    'scripts/size-fixtures/select.js',
    '34.7 kB',
  ),
  jsEntry(
    '@manti-ui/react { DatePicker }',
    'scripts/size-fixtures/date-picker.js',
    '44.8 kB',
  ),
  jsEntry(
    '@manti-ui/react/data-table { DataTable }',
    'scripts/size-fixtures/data-table.js',
    '30.9 kB',
  ),
  cssEntry(
    '@manti-ui/styles/base.css',
    'scripts/size-fixtures/base.css',
    '6.5 kB',
  ),
  cssEntry(
    '@manti-ui/styles/base.css + components/button.css',
    'scripts/size-fixtures/base-button.css',
    '7.65 kB',
  ),
  cssEntry(
    '@manti-ui/styles/index.css',
    'scripts/size-fixtures/index.css',
    '28.3 kB',
  ),
];
