/**
 * Verify the per-component CSS packaging contract for `@manti-ui/styles`:
 *
 * 1. `src/base-entry.css` declares the same `@layer` order as `src/index.css`
 *    and imports the scoped reset, tokens, base, size, and motion sheets.
 * 2. Every `src/components/<name>.css` declares the same `@layer` order as
 *    `src/index.css` up front and imports no token, base, reset, size, or
 *    motion sheet.
 * 3. `package.json` `exports` and `publishConfig.exports` resolve `./base.css`
 *    and `./components/<name>.css` for every component sheet (both development
 *    and built targets exist on disk).
 * 4. Every built `dist/base.css` and `dist/components/<name>.css` preserves the
 *    exact layer order of `dist/index.css`, and no built component entry emits
 *    reset, token, theme, base, or motion rule blocks.
 *
 *   node scripts/check-component-entries.mjs
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, '..');
const srcDir = resolve(pkgRoot, 'src');
const distDir = resolve(pkgRoot, 'dist');
const componentsDir = resolve(srcDir, 'components');

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/**
 * Return the ordered list of layer names as first established in `css`,
 * scanning both statement rules (`@layer a, b;`) and block rules (`@layer a {`).
 */
function extractLayerOrder(css) {
  const clean = stripComments(css);
  const seen = [];
  for (const match of clean.matchAll(/@layer\s+([^;{]+)\s*([;{])/g)) {
    const names = match[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const name of names) {
      if (!seen.includes(name)) seen.push(name);
    }
  }
  return seen;
}

/** Return every `@import` target string in `css`. */
function extractImports(css) {
  const clean = stripComments(css);
  return [...clean.matchAll(/@import\s+['"]([^'"]+)['"]\s*;/g)].map(
    (m) => m[1],
  );
}

/** Resolve a subpath against a package.json exports map (exact or `*` pattern). */
function resolveExportEntry(exportsMap, subpath) {
  if (Object.hasOwn(exportsMap, subpath)) return exportsMap[subpath];
  for (const [pattern, target] of Object.entries(exportsMap)) {
    if (!pattern.includes('*')) continue;
    const [prefix, suffix] = pattern.split('*');
    if (subpath.startsWith(prefix) && subpath.endsWith(suffix)) {
      const star = subpath.slice(prefix.length, subpath.length - suffix.length);
      if (typeof target === 'string') return target.replaceAll('*', star);
      if (target && typeof target === 'object') {
        return Object.fromEntries(
          Object.entries(target).map(([k, v]) => [
            k,
            typeof v === 'string' ? v.replaceAll('*', star) : v,
          ]),
        );
      }
    }
  }
  return undefined;
}

const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

const errors = [];

const indexSource = await readFile(resolve(srcDir, 'index.css'), 'utf8');
const expectedLayers = extractLayerOrder(indexSource);
if (expectedLayers.length === 0) {
  errors.push('src/index.css declares no @layer order.');
}

// 1. Check src/base-entry.css
const baseEntrySource = await readFile(
  resolve(srcDir, 'base-entry.css'),
  'utf8',
);
const baseEntryLayers = extractLayerOrder(baseEntrySource);
if (!eq(baseEntryLayers, expectedLayers)) {
  errors.push(
    `src/base-entry.css layer order [${baseEntryLayers.join(', ')}] does not match src/index.css [${expectedLayers.join(', ')}]`,
  );
}
const baseImports = extractImports(baseEntrySource);
for (const required of [
  './reset.css',
  './tokens.css',
  './base.css',
  './size.css',
  './motion/full.css',
  './motion/none.css',
]) {
  if (!baseImports.includes(required)) {
    errors.push(`src/base-entry.css is missing @import '${required}'`);
  }
}
if (baseImports.includes('./reset-global.css')) {
  errors.push(
    'src/base-entry.css must import the scoped reset, not reset-global.css',
  );
}

// 2. Check every src/components/<name>.css
const componentFiles = (await readdir(componentsDir))
  .filter((f) => f.endsWith('.css'))
  .sort();

const componentSet = new Set(componentFiles);

for (const file of componentFiles) {
  const source = await readFile(resolve(componentsDir, file), 'utf8');
  const clean = stripComments(source).trimStart();
  const leadingLayer = clean.match(/^@layer\s+([^;{]+)\s*;/);
  if (!leadingLayer) {
    errors.push(
      `src/components/${file}: must begin with the @layer order declaration`,
    );
  } else {
    const declared = leadingLayer[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!eq(declared, expectedLayers)) {
      errors.push(
        `src/components/${file}: @layer order [${declared.join(', ')}] does not match src/index.css [${expectedLayers.join(', ')}]`,
      );
    }
  }

  for (const imp of extractImports(source)) {
    if (!imp.startsWith('./') || imp.includes('/') !== true) {
      errors.push(
        `src/components/${file}: unexpected @import '${imp}' — only sibling component partials are allowed`,
      );
      continue;
    }
    const targetName = imp.slice(2);
    if (targetName.includes('/') || !componentSet.has(targetName)) {
      errors.push(
        `src/components/${file}: forbidden or missing @import '${imp}' — component entries must not import tokens, base, reset, size, or motion sheets`,
      );
    }
  }
}

// 3. Check package.json exports and publishConfig.exports + disk presence
const pkg = JSON.parse(
  await readFile(resolve(pkgRoot, 'package.json'), 'utf8'),
);
const subpaths = [
  './base.css',
  ...componentFiles.map((file) => `./components/${file}`),
];

for (const subpath of subpaths) {
  const devEntry = resolveExportEntry(pkg.exports ?? {}, subpath);
  if (
    !devEntry ||
    typeof devEntry !== 'object' ||
    typeof devEntry.development !== 'string' ||
    typeof devEntry.default !== 'string'
  ) {
    errors.push(
      `package.json exports does not resolve "${subpath}" with both "development" and "default" conditions`,
    );
  } else {
    if (!existsSync(resolve(pkgRoot, devEntry.development))) {
      errors.push(
        `package.json exports["${subpath}"].development -> "${devEntry.development}" does not exist`,
      );
    }
    if (!existsSync(resolve(pkgRoot, devEntry.default))) {
      errors.push(
        `package.json exports["${subpath}"].default -> "${devEntry.default}" does not exist`,
      );
    }
  }

  const pubEntry = resolveExportEntry(
    pkg.publishConfig?.exports ?? {},
    subpath,
  );
  const pubTarget =
    typeof pubEntry === 'string'
      ? pubEntry
      : pubEntry && typeof pubEntry === 'object'
        ? pubEntry.default
        : undefined;
  if (typeof pubTarget !== 'string') {
    errors.push(
      `package.json publishConfig.exports does not resolve "${subpath}"`,
    );
  } else if (!existsSync(resolve(pkgRoot, pubTarget))) {
    errors.push(
      `package.json publishConfig.exports["${subpath}"] -> "${pubTarget}" does not exist`,
    );
  }
}

// 4. Check built dist/index.css, dist/base.css, and every dist/components/*.css
for (const builtRel of [
  'index.css',
  'base.css',
  ...componentFiles.map((f) => `components/${f}`),
]) {
  const builtPath = resolve(distDir, builtRel);
  if (!existsSync(builtPath)) {
    errors.push(`dist/${builtRel} is missing`);
    continue;
  }
  const builtCss = await readFile(builtPath, 'utf8');
  const builtLayers = extractLayerOrder(builtCss);
  if (!eq(builtLayers, expectedLayers)) {
    errors.push(
      `dist/${builtRel}: layer order [${builtLayers.join(', ')}] does not match expected [${expectedLayers.join(', ')}]`,
    );
  }
  if (builtRel.startsWith('components/')) {
    for (const forbidden of [
      'manti.reset',
      'manti.tokens',
      'manti.theme',
      'manti.base',
      'manti.motion',
    ]) {
      const blockPattern = new RegExp(
        `@layer\\s+${forbidden.replace('.', '\\.')}\\s*\\{`,
      );
      if (blockPattern.test(builtCss)) {
        errors.push(
          `dist/${builtRel}: emits a @layer ${forbidden} { ... } rule block — component entries must not bundle base, token, reset, theme, or motion rules`,
        );
      }
    }
  }
}

if (errors.length > 0) {
  console.error('\nComponent CSS entry contract violations:\n');
  for (const error of errors) console.error(`  • ${error}`);
  console.error('');
  process.exit(1);
}

console.log(
  `✓ component CSS entries (${componentFiles.length} components + base.css)`,
);
