# @manti-ui/styles

## 0.15.0

### Minor Changes

- [#211](https://github.com/manti-ui/ui/pull/211) [`46d565f`](https://github.com/manti-ui/ui/commit/46d565fdd3fc84b51c66670567b8687e1383582c) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Add `ColorSwatchPicker`, a single-select listbox of `ColorSwatch` options on the Zag listbox machine. `layout="grid"` (with `columns`) moves in two dimensions and `layout="stack"` runs horizontally or vertically; arrow keys move, Space or Enter selects, and typing a color name moves to it. Nothing is selected without a `value` or `defaultValue`. The selected cue is two rings in contrasting neutrals, drawn with borders only, and forced colors draw them in `Highlight` and `CanvasText`. Adds the `--manti-color-swatch-picker-gap`, `-radius`, `-ring-width`, `-ring-inner-width`, `-label-gap`, `-label-font-size`, `-label-font-weight` and `-label-line-height` component tokens and the `--manti-opacity-disabled` semantic token.

- [#211](https://github.com/manti-ui/ui/pull/211) [`46d565f`](https://github.com/manti-ui/ui/commit/46d565fdd3fc84b51c66670567b8687e1383582c) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Add `ColorSwatch`, a named color swatch: `role="img"` with `aria-roledescription="color swatch"` and the color's name from `getColorName` (or `colorName`), with a consumer `aria-label` spoken in front as context. Its edge uses the new `--manti-border-contrast` role, gated at 3:1 against the neutral surfaces, and forced-colors mode keeps the real fill with a `CanvasText` edge. Adds the `--manti-color-swatch-size`, `-radius` and `-border-width` component tokens and the `--manti-border-width` semantic token.

- [#213](https://github.com/manti-ui/ui/pull/213) [`bc6a5bf`](https://github.com/manti-ui/ui/commit/bc6a5bf7e61d7c3c1c18b84a69faa91918d9c793) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Manti's CSS no longer restyles the application's own markup. The reset in `index.css` now matches only Manti's parts and what renders inside them (`:where([data-scope], [data-scope] *)`), so a non-Manti `<canvas>`, `<img>`, `<svg>`, heading, link or button keeps its browser defaults. The page defaults in `base.css` (background, ambient mesh, text color, font, text rendering) apply only through `.manti-app`, with no bare `body` rule, and the selection color is scoped to Manti's parts and the `.manti-app` subtree.

  **Migration:**

  - To keep the global reset on every element, import the new opt-in entry after `index.css`:

    ```ts
    import '@manti-ui/styles/index.css';
    import '@manti-ui/styles/reset.css';
    ```

  - To keep Manti's page background, font and selection color, add `.manti-app` to the app shell, for example `<body class="manti-app">`.

- [#212](https://github.com/manti-ui/ui/pull/212) [`a971403`](https://github.com/manti-ui/ui/commit/a97140346e09e69ac5a6cb14123035ab1d264087) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Ship `@manti-ui/styles/base.css` and one per-component CSS entry at `@manti-ui/styles/components/<name>.css` for every component stylesheet. Applications that render a subset of Manti components can import `base.css` once (layer order, scoped reset, tokens, page defaults, shared size channel, control defaults, and motion tiers) followed by only the component entries they use; each component entry declares the same `@layer` order as `index.css` and pulls in any shared component partials it depends on without bundling tokens, base, or reset sheets. `@manti-ui/styles/index.css` and `@manti-ui/styles/reset.css` are unchanged.

- [#226](https://github.com/manti-ui/ui/pull/226) [`4d60f73`](https://github.com/manti-ui/ui/commit/4d60f73dbd0c319c6afbaaa523202392fb1d88a5) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Separate hue (`variant`) from emphasis (`appearance`) on `Button` and `Badge` per founder ruling [#121](https://github.com/manti-ui/ui/issues/121) (`https://github.com/manti-ui/ui/issues/121#issuecomment-7442031152`):

  - **`appearance` prop & `data-appearance` attribute:** `Button` accepts `appearance?: 'solid' | 'soft' | 'outline' | 'ghost' | 'link'` (default `'solid'`) and `Badge` accepts `appearance?: 'solid' | 'soft' | 'outline'` (default `'solid'` when a hue `variant` is set, `'soft'` when `variant` is omitted). `button.css` and `badge.css` select every treatment from `[data-appearance]` using `--variant-*` tokens alone, so any built-in hue or custom `[data-variant='<name>']` block works across every appearance without component-specific CSS.
  - **Custom variants on `Badge`:** `BadgeVariant` now accepts custom `string & {}` variant names alongside built-in hues.
  - **Migration note (deprecated aliases, removed in 1.0):** Existing emphasis values on `variant` (`secondary` → `appearance="soft"`, `tertiary` → `appearance="ghost"`, `outline` → `appearance="outline"`, `link` → `appearance="link"` on `Button`; `secondary` → `appearance="soft"`, `outline` → `appearance="outline"` on `Badge`) keep rendering identically when `appearance` is omitted, are marked `@deprecated` in TypeScript docs, and warn once per alias in development.

### Patch Changes

- [#220](https://github.com/manti-ui/ui/pull/220) [`65b9cb6`](https://github.com/manti-ui/ui/commit/65b9cb6250add1ff9495bdae8873027d6b2f64ba) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Allow `Button` labels to wrap onto centred lines by default (`white-space: normal` with `overflow-wrap: anywhere`) so buttons reflow cleanly at 320px viewports and 200% text size, and add a `noWrap?: boolean` prop (`data-no-wrap="true"`) as the single-line escape hatch. `iconOnly` buttons stay single-line and square, `loading` preserves wrapped width and height, `variant="link"` flows inline with surrounding text, and `--manti-button-padding-y` is exposed and registered in `componentTokens` of `@manti-ui/tokens` for vertical breathing room on wrapped lines.

- [#224](https://github.com/manti-ui/ui/pull/224) [`9d1b76d`](https://github.com/manti-ui/ui/commit/9d1b76d4169e0145b583a0a2f2e16c549ce883ad) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Add a Button-only `xs` size (`--manti-control-height-xs: 1.5rem`, exposed in `@manti-ui/tokens`, regenerated into `@manti-ui/styles`, mirrored in Oklava density output and the Tailwind bridge, and resolved through a button-scoped `xs` block in `size.css`) and centre `iconOnly` buttons reliably on both axes at `xs`, `sm`, `md`, and `lg` via explicit square dimensions, grid centering on `[data-part='label']`, and `line-height: var(--manti-leading-none)`.

- [#222](https://github.com/manti-ui/ui/pull/222) [`d894f35`](https://github.com/manti-ui/ui/commit/d894f3534ea6c5d4d6825b17c9a77072e52f6fa1) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Combobox: add item groups via `ComboboxItem.group` and `ComboboxProps.groups` (`ComboboxGroup[]`), rendering each named group as `role="group"` labelled by its heading (`api.getItemGroupProps` / `api.getItemGroupLabelProps`) in declared display order with `maxVisibleItems` slicing in group order. Style `item-group` and `item-group-label` from typography and spacing tokens and register the `--manti-combobox-group-gap`, `--manti-combobox-group-label-padding-y`, `--manti-combobox-group-label-padding-x`, and `--manti-combobox-group-label-font-size` component tokens.

- [#228](https://github.com/manti-ui/ui/pull/228) [`63ac417`](https://github.com/manti-ui/ui/commit/63ac417fab27508f61715663920f49cfa5d6ef20) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - `Menu` and `ContextMenu` now accept a `footer?: ReactNode` prop for non-command content such as an inline theme `SegmentedControl`. The footer renders inside the same floating panel (`[data-part="content"]`) but outside the `role="menu"` list (`[data-part="list"]`), keeping arrow-key navigation and typeahead strictly on commands while Tab moves into the footer, interactions inside the footer keep the menu open, and Escape or an outside press still closes the panel and restores focus. Spacing and the edge-to-edge top divider on `[data-part="footer"]` use existing menu component tokens and semantic tokens in `menu.css`.

- [#225](https://github.com/manti-ui/ui/pull/225) [`8e3a980`](https://github.com/manti-ui/ui/commit/8e3a9801b7115d44359b29fd5a156f00362fb148) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - `Menu` and `ContextMenu` action items now support navigation links via `href`, `target`, and `rel` for plain `<a>` roots and polymorphic `as` (from `PolymorphicProps`) for router `Link` components such as React Router and Next.js. Link items keep `role="menuitem"`, highlight, typeahead, identical styling (`text-decoration: none` in `menu.css`), and unmodified middle-click / Cmd-click / Ctrl-click new-tab behavior while blocking navigation when disabled. Wired Zag's `navigate` machine option (and exposed an optional `navigate` prop on `Menu` and `ContextMenu`) so keyboard `Enter` follows the link and closes the menu.

- [#229](https://github.com/manti-ui/ui/pull/229) [`41bad4e`](https://github.com/manti-ui/ui/commit/41bad4e0aef7786da0e0593d2c24ad23541b892d) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - `Menu` and `ContextMenu` now open a radio menu at its checked option and scroll that row into view on both keyboard and pointer opens, without Zag's keyboard first-item highlight overwriting it. Both components also accept `highlightedValue`, `defaultHighlightedValue`, and `onHighlightChange(value: string | null)` (any consumer-supplied value wins over the checked-radio default), and `menu.css` adds the `--manti-menu-max-height` component token (`18rem`) with vertical panel scrolling so long radio menus scroll cleanly.

- [#217](https://github.com/manti-ui/ui/pull/217) [`6af652a`](https://github.com/manti-ui/ui/commit/6af652aa881363d82cd3352c43644cf197666db8) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Route the `primary` variant, `--manti-accent-fill`, and `--manti-selection-bg` through a public 12-step `--manti-accent-1`…`--manti-accent-12` alias ramp and `--manti-accent-ink`. `@manti-ui/tokens` exports `accentTokens` and `MantiAccentToken` (defaulting to `--manti-tomato-1`…`12` and `var(--manti-ink-light)` via `radixInk`). `@manti-ui/styles` generates those defaults in `tokens.css`, points `[data-variant='primary']`, `--manti-accent-fill` (`var(--manti-accent-9)`), and `--manti-selection-bg` (`var(--manti-accent-5)`) at them, and generates shipped presets as `--manti-accent-*` values instead of `[data-variant='primary']` blocks. Without an override, default and preset colors are unchanged.

- [#196](https://github.com/manti-ui/ui/pull/196) [`7b9a508`](https://github.com/manti-ui/ui/commit/7b9a508d6ace6dcfcc7734c42804b6624dc57b25) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - The default primary is now Radix `tomato` instead of Radix `orange`. `@manti-ui/tokens` adds the `tomato` scale to `colorScales` and `tomatoA` to `alphaScales`, and the default `manti` preset names `tomato` as its primary. `@manti-ui/styles` generates `--manti-tomato-1…12` and `--manti-tomato-a1…a12`, points the `primary` variant, `--manti-accent-fill` and `--manti-selection-bg` at the tomato steps, adds the Tailwind `tomato-*` utilities and moves `primary-*` onto tomato. Oklava's primary picker now starts on tomato. The `orange` scale is still generated and available, so `--manti-orange-*` and `bg-orange-*` keep working.

- [#223](https://github.com/manti-ui/ui/pull/223) [`62d23c7`](https://github.com/manti-ui/ui/commit/62d23c7170e76c3246a91c0b4d1bdbe833668fbc) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - `RadioGroup`: add optional per-item `description` (rendered in `data-part="item-description"` and linked to the radio input via `aria-describedby`), optional per-item decorative `icon` (`data-part="item-icon"`), and a selectable card layout (`layout?: 'list' | 'card'`, default `'list'`, rendered as `data-layout`) with grid columns driven by `--manti-radio-group-columns` and root `style` passthrough. Register the new `radio-group` component tokens (`description-font-size`, `icon-size`, `columns`, `card-gap`, `card-padding-x`, `card-padding-y`, `card-radius`, `card-min-width`) in `componentTokens` of `@manti-ui/tokens`.

- [#227](https://github.com/manti-ui/ui/pull/227) [`913b440`](https://github.com/manti-ui/ui/commit/913b440d8c542f608b994e70509189541e9c18ab) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Allow rich option content (`label: ReactNode` with `textValue: string` required whenever `label` is not a string) and generic item types (`TItem`) in `Select`, `Combobox`, and `Listbox`. Every plain-text path (typeahead, Combobox filtering and selection-sync, Select trigger and hidden `<option>`, Combobox input and multi-select chips, and each option's accessible name) reads `textValue ?? label`, while `item-text` lays out rich rows with flex alignment and the existing `--manti-*-item-gap` component tokens.

- [#215](https://github.com/manti-ui/ui/pull/215) [`6359b35`](https://github.com/manti-ui/ui/commit/6359b35c06056938065b61341f252ba8926baa95) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - `SegmentedControl`: `--manti-segmented-control-height` now defaults to `var(--manti-size-control-height, var(--manti-control-height-md))` across `sm` (`1.8rem`), `md` (`2.2rem`), and `lg` (`2.7rem`) instead of bare per-size literals, and is declared on the `root` part so `rootProps.style`, `className`, and `[data-part='root']` overrides take effect alongside `[data-part='item']`. Shared `--manti-control-height-*` tokens are unchanged; apps needing a 44px touch target override `--manti-segmented-control-height` or `--manti-control-height-lg`.

- [#219](https://github.com/manti-ui/ui/pull/219) [`98b8d06`](https://github.com/manti-ui/ui/commit/98b8d067961e666edfb642cb0e4b47cfffe4f8f3) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - TreeView: widen `TreeNode.label` to `ReactNode` with a `textValue` string for typeahead (required whenever `label` is not a string), and add an `end` render prop that renders trailing content inside `data-part="node-end"` linked to its row via `aria-describedby` so screen readers announce the title as the accessible name and the end content as the description. Register the `--manti-tree-view-end-gap`, `--manti-tree-view-end-offset`, and `--manti-tree-view-end-font-size` component tokens.

- [#221](https://github.com/manti-ui/ui/pull/221) [`5bc59d4`](https://github.com/manti-ui/ui/commit/5bc59d49af60386f355d4ed8b5fad786ea20f77f) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Extend the type scale with `6xl`–`9xl` display stops (`3.75rem`, `4.5rem`, `6rem`, `8rem`, emitted as `calc(var(--manti-text-base) * 3.75 | 4.5 | 6 | 8)` into `--manti-text-6xl` through `--manti-text-9xl` and bridged onto Tailwind's `--text-6xl`…`--text-9xl`) and add `textStyle?: TextStyle` (`'label'`) on `Text`, rendering `data-text-style="label"` with uppercase text and `var(--manti-tracking-widest)` tracking that composes with `size`, `emphasis`, and `variant`. `TextScale`, `TextSize`, `Text`, and `Heading` accept `6xl`–`9xl` with and without `/weight` suffixes.

- Updated dependencies [[`65b9cb6`](https://github.com/manti-ui/ui/commit/65b9cb6250add1ff9495bdae8873027d6b2f64ba), [`9d1b76d`](https://github.com/manti-ui/ui/commit/9d1b76d4169e0145b583a0a2f2e16c549ce883ad), [`46d565f`](https://github.com/manti-ui/ui/commit/46d565fdd3fc84b51c66670567b8687e1383582c), [`46d565f`](https://github.com/manti-ui/ui/commit/46d565fdd3fc84b51c66670567b8687e1383582c), [`d894f35`](https://github.com/manti-ui/ui/commit/d894f3534ea6c5d4d6825b17c9a77072e52f6fa1), [`41bad4e`](https://github.com/manti-ui/ui/commit/41bad4e0aef7786da0e0593d2c24ad23541b892d), [`6af652a`](https://github.com/manti-ui/ui/commit/6af652aa881363d82cd3352c43644cf197666db8), [`7b9a508`](https://github.com/manti-ui/ui/commit/7b9a508d6ace6dcfcc7734c42804b6624dc57b25), [`62d23c7`](https://github.com/manti-ui/ui/commit/62d23c7170e76c3246a91c0b4d1bdbe833668fbc), [`98b8d06`](https://github.com/manti-ui/ui/commit/98b8d067961e666edfb642cb0e4b47cfffe4f8f3), [`5bc59d4`](https://github.com/manti-ui/ui/commit/5bc59d49af60386f355d4ed8b5fad786ea20f77f), [`4d60f73`](https://github.com/manti-ui/ui/commit/4d60f73dbd0c319c6afbaaa523202392fb1d88a5)]:
  - @manti-ui/tokens@0.15.0

## 0.14.0

### Minor Changes

- [#184](https://github.com/manti-ui/ui/pull/184) [`3ce2dd1`](https://github.com/manti-ui/ui/commit/3ce2dd1af7145d773deceb0ca44e22b1645c6520) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - `Combobox` can back a remote search. New props: `inputValue`, `defaultInputValue` and `onInputValueChange` control the typed text; `filter={false}` renders `items` as given, and a `filter` function replaces the built-in label match; `loading` shows a spinner row announced through `role="status"`; `emptyContent` fills the open listbox when it has no rows; `minChars` keeps the listbox closed until the query is long enough. A pick now survives an `items` update that no longer holds it, and multi-select chips keep their labels. The popup joins the control's seam when it shows only the loading or empty row. Without the new props, behavior is unchanged.

  New `loading` and `empty` anatomy parts, and three registered component tokens: `--manti-combobox-status-padding-y`, `--manti-combobox-status-padding-x` and `--manti-combobox-status-gap`.

- [#191](https://github.com/manti-ui/ui/pull/191) [`d876d65`](https://github.com/manti-ui/ui/commit/d876d65e12bb71f40d25fbad57dad483875f35ac) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Complete the component-token sweep: drawer, editable, hover-card, navigation-menu, pagination, pin-input, rating-group, scroll-area, signature-pad, steps, tags-input and toggle now expose their structural values (radius, padding, gap, font size and similar) as public `--manti-{component}-*` tokens registered in `componentTokens`. Every new token defaults to the value it replaced, so nothing renders differently.

- [#185](https://github.com/manti-ui/ui/pull/185) [`a194f8a`](https://github.com/manti-ui/ui/commit/a194f8a6fc0005c8c5077b5ca7f399c497518e35) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Add `--manti-font-display`, the face of `Heading` and every component title part (Card, Dialog, Drawer, Popover, Alert, Toast, Tour, FloatingPanel, DataTable, and the Steps item title). It is the new `display` key of `fontFamily` in `@manti-ui/tokens` and defaults to `var(--manti-font-sans)`, so nothing changes until a theme sets it. The Tailwind theme maps it to `--font-display`.

- [#153](https://github.com/manti-ui/ui/pull/153) [`164d1c6`](https://github.com/manti-ui/ui/commit/164d1c659a4dd09e7641e84ff24ef5e4cfacc996) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Types: the published `.d.ts` files now import each other by full paths (`./meta.js`, `./components/index.js`), so an app type checked with `"moduleResolution": "NodeNext"` or `"Node16"` sees every export. `@manti-ui/styles` no longer declares a side-effect `./index.css` import in its types; the stylesheet still ships as `@manti-ui/styles/index.css`. The runtime JavaScript is unchanged.

- [#183](https://github.com/manti-ui/ui/pull/183) [`dac2ee2`](https://github.com/manti-ui/ui/commit/dac2ee2d6a0eda7f54a21a9d866ef8e51b60192c) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - `Popover` gains `width`, `maxWidth` and `contentProps`. `width` and `maxWidth` write the `--manti-popover-width` (new, default `max-content`) and `--manti-popover-max-width` component tokens on the content part, so a wider panel needs no CSS. `contentProps` merges attributes onto the content part the way `Menu` does, with the machine's props winning. The panel's max width is now clamped to the viewport less a `--manti-space-8` gutter, and the title and description wrap long words instead of overflowing the panel.

- [#167](https://github.com/manti-ui/ui/pull/167) [`0a3106c`](https://github.com/manti-ui/ui/commit/0a3106c3dba00ae42f980bfc9e41039178fb1ba3) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Color now comes from Radix Colors, and this ships as the 0.14.0 minor. The bump type is `patch` on purpose: with the `fixed` package group, a `minor` changeset moves a 0.x version to 1.0.0, so 0.14.0 is cut by hand and this entry carries the notes.

  **`--manti-{hue}-{N}` changes meaning.** Each primitive scale (`gray`, `orange`, `green`, `amber`, `red`, `blue`) is now the 12-step scale of the same name in `@radix-ui/colors`, with `gray` backed by Radix `slate`. A step used to be one fixed lightness that ran light to dark. Now each step is a `light-dark()` pair of the Radix light and dark step with the same number, so it names a job in both schemes: `--manti-gray-1` is the app background in light and in dark, `9` is the solid fill, `12` is high-contrast text. Role names (`--manti-bg`, `--manti-text`, `--manti-border`, ...) and the `--variant-*` vocabulary keep their names and jobs. Anything that reads a raw step directly, including the Tailwind bridge's `bg-orange-500` style utilities and stylesheets exported from Theme Studio, gets a different color and should be checked in both schemes.

  **Roles follow the Radix steps exactly.** The neutral `--manti-focus-ring` is `gray-8`. `--manti-warning-text` and every variant's `--variant-soft-text` use step 11. `--manti-text-subtle` now shares step 11 with `--manti-text-muted`. Labels on solid fills use the new fixed inks `--manti-ink-light` and `--manti-ink-dark`, through `--manti-text-on-accent` and the new `--manti-text-on-bright`, picked by Radix's step 9 rule (`radixInk`): light on every scale except Sky, Mint, Lime, Yellow and Amber. The contrast check reports these Radix-fixed pairs instead of gating them.

  **`--manti-cool-hue` is removed.** The neutral is no longer tinted from one hue. To move it, pick another Radix gray: a preset on that gray, Oklava, Theme Studio, or the `--manti-gray-*` overrides written from the catalog below. A stylesheet that still sets `--manti-cool-hue` changes nothing.

  **Presets name Radix scales.** `MantiPresetDefinition` drops `coolHue` and free color strings: `colors` names a Radix scale per variant and `neutral` names a Radix gray. Violet is `violet` on `mauve`, Ocean `sky` on `slate`, Forest `grass` on `sage`, Rose `ruby` on `mauve`, Graphite `slate` on `slate`.

  **`@manti-ui/tokens`** adds the `radixScales` catalog (25 accents and 6 grays, light and dark steps each, and the gray each accent pairs with), `radixAccentScaleNames`, `radixGrayScaleNames`, `colorScales`, `alphaScales` and `colorInks`, and the `MantiRadixScale`, `MantiRadixAccentScale`, `MantiRadixGrayScale`, `MantiRadixScaleEntry`, `MantiColorScale` and `MantiScaleStep` types. `colorPrimitives` now holds the `light-dark()` value of each step.

  **`@manti-ui/oklava`** picks every variant and the neutral by Radix scale name instead of a free color. Removed: `toHex`, `ACCENT_COLORS`, `NEUTRAL_HUES` and the `neutralHue` theme field. Added: `COLOR_SCALES`, `NEUTRAL_SCALES`, `scaleOf`, `scaleLabel` and the `neutral` theme field. A saved Oklava theme from an earlier version keeps its other settings, and its hex colors and neutral hue fall back to its preset's Radix scales.

- Updated dependencies [[`3ce2dd1`](https://github.com/manti-ui/ui/commit/3ce2dd1af7145d773deceb0ca44e22b1645c6520), [`d876d65`](https://github.com/manti-ui/ui/commit/d876d65e12bb71f40d25fbad57dad483875f35ac), [`565daf2`](https://github.com/manti-ui/ui/commit/565daf2ef48cfd78c73a88c1e07478842202840b), [`a194f8a`](https://github.com/manti-ui/ui/commit/a194f8a6fc0005c8c5077b5ca7f399c497518e35), [`164d1c6`](https://github.com/manti-ui/ui/commit/164d1c659a4dd09e7641e84ff24ef5e4cfacc996), [`dac2ee2`](https://github.com/manti-ui/ui/commit/dac2ee2d6a0eda7f54a21a9d866ef8e51b60192c), [`0a3106c`](https://github.com/manti-ui/ui/commit/0a3106c3dba00ae42f980bfc9e41039178fb1ba3)]:
  - @manti-ui/tokens@0.14.0

## 0.11.1

### Patch Changes

- [#100](https://github.com/manti-ui/ui/pull/100) [`5928baf`](https://github.com/manti-ui/ui/commit/5928bafa5caf7fc1959d2ac71df9bbed0e70a669) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - Steady the seams, the leading, and the radius of single-line controls.

  **Select and Combobox** kept a connected popup honest by painting the shared
  edge `transparent`, which let the panel behind show through as a pale line and
  still reserved the border's width. Both now zero the width on the seam side
  only — the trigger keeps the neutral `--manti-border` while open, the popup
  drops its own seam edge, and neither paints a second line along the join. The
  popup's outside corners resolve from the same clamped radius as the trigger, so
  `round` and `pill` cannot produce a mismatched pair.

  **Leading.** Single-line controls now share one vertical rhythm through the new
  `--manti-leading-control` token, declared once in `styles/index.css` for every
  control that renders one line of text. Components no longer invent their own
  value: Segmented Control's item text inherits the shared leading instead of
  pinning `--manti-leading-none`, and Checkbox's box is `vertical-align: middle`
  so a toggle no longer re-measures the line box around it. That last one was
  visible in DataTable, where checking the select-all box shortened the header row
  by ~1px and shifted every body row with it.

  **Radius.** `--manti-size-control-radius` steps one stop tighter than the panel
  radius at `md` and `lg`, and the `round` profile's factor moves `1.4` → `1.2`;
  together they stop a default-size button from reading as a pill.

  **Listbox** items highlight and press on their own variant's soft ladder rather
  than the neutral wash, hover and roving focus land on the same surface, and a
  checked row holds the `active` rung so selection stays legible under the
  keyboard. The cursor is `default`, matching a listbox rather than a link.

  Also: the DatePicker trigger drops the UA button padding it was inheriting.

- Updated dependencies [[`5928baf`](https://github.com/manti-ui/ui/commit/5928bafa5caf7fc1959d2ac71df9bbed0e70a669)]:
  - @manti-ui/tokens@0.11.1

## 0.2.0

### Minor Changes

- **Button** — expose a `--manti-button-cursor` component token (default `default`) so an app can set the cursor globally via one variable; the pressed state is also simplified to a crisper `translateY(1px)` nudge ([#54](https://github.com/manti-ui/ui/pull/54)).
- **Checkbox** — expose a `--manti-checkbox-indicator-size` component token controlling the check indicator's size within the control, with per-size defaults ([#55](https://github.com/manti-ui/ui/pull/55)).
- **Switch** — the thumb squishes (shrinks in height) while the control is pressed, for a more tactile press ([#56](https://github.com/manti-ui/ui/pull/56)).
- **Calendar** / **ColorPicker** / **Tabs** — styles for the new Calendar month grid, the ColorPicker copy row, and the compact `sm` Tabs size ([#48](https://github.com/manti-ui/ui/pull/48), [#52](https://github.com/manti-ui/ui/pull/52), [#51](https://github.com/manti-ui/ui/pull/51)).

### Patch Changes

- Updated dependencies:
  - @manti-ui/tokens@0.2.0

## 0.1.5

### Patch Changes

- [#61](https://github.com/manti-ui/ui/pull/61) [`599d6f1`](https://github.com/manti-ui/ui/commit/599d6f19e2848bbde0c1331363ef8bdfc98851f1) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - fix(clipboard): keep the focus border neutral, tint only when copied ([#53](https://github.com/manti-ui/ui/issues/53))

  `:focus-within` used `--tone-ring` for the control border, so with the default `tone="success"` simply focusing the field turned it green — indistinguishable from the copied confirmation. Focus now uses the neutral `--manti-focus-ring`, and a new `&[data-copied]` rule applies the tone ring only during the copied timeout.

- [#61](https://github.com/manti-ui/ui/pull/61) [`599d6f1`](https://github.com/manti-ui/ui/commit/599d6f19e2848bbde0c1331363ef8bdfc98851f1) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - fix(tabs): scope trigger/indicator styles to the list's direct children ([#50](https://github.com/manti-ui/ui/issues/50))

  Tabs variant rules matched any descendant `[data-part='trigger']`/`[data-part='indicator']` under the root, so components rendered inside tab content (e.g. a Clipboard's icon wrappers) leaked the sliding-thumb chrome. Both parts are now anchored through `> [data-part='list'] >`, leaving embedded components untouched with no visual change to the tabs themselves.

- Updated dependencies []:
  - @manti-ui/tokens@0.1.5

## 0.1.4

### Patch Changes

- [#45](https://github.com/manti-ui/ui/pull/45) [`c41eb8a`](https://github.com/manti-ui/ui/commit/c41eb8a6d912a6215d6a2e270dcfdae07ba95578) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - **Splitter** — rework the resize handle so it grows visually without reflowing
  the panels: the trigger is now a fixed-width grab track holding a thin line
  (drawn with `::before`) that tones and widens via an outline on hover/drag,
  instead of animating the track's own width. The widen/tone is keyed on
  `:hover`/`[data-dragging]` (not `[data-focus]`) so the handle no longer stays
  stuck in the active tone after a mouse drag ends. Adds three component tokens —
  `--manti-splitter-handle-size`, `--manti-splitter-line-size`, and
  `--manti-splitter-line-size-active`.
- Updated dependencies [[`c41eb8a`](https://github.com/manti-ui/ui/commit/c41eb8a6d912a6215d6a2e270dcfdae07ba95578)]:
  - @manti-ui/tokens@0.1.4

## 0.1.3

### Patch Changes

- [#41](https://github.com/manti-ui/ui/pull/41) [`ee4c699`](https://github.com/manti-ui/ui/commit/ee4c6999da17401776eea8e7668fa520bd0da98c) Thanks [@tutkuofnight](https://github.com/tutkuofnight)! - **ColorPicker** — center the hue/alpha slider thumb (it previously sat low
  because Zag positions the channel thumb with `top: 50%` but adds no centering
  transform, unlike the area thumb) and stop the slider track from clipping it.
  Add a `showValueText` prop (default `true`) so the trigger can show only the
  color swatch, hiding the formatted value text.
- Updated dependencies []:
  - @manti-ui/tokens@0.1.3
