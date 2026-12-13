---
'@manti-ui/styles': minor
'@manti-ui/react': minor
'@manti-ui/tokens': patch
---

Separate hue (`variant`) from emphasis (`appearance`) on `Button` and `Badge` per founder ruling #121 (`https://github.com/manti-ui/ui/issues/121#issuecomment-7442031152`):

- **`appearance` prop & `data-appearance` attribute:** `Button` accepts `appearance?: 'solid' | 'soft' | 'outline' | 'ghost' | 'link'` (default `'solid'`) and `Badge` accepts `appearance?: 'solid' | 'soft' | 'outline'` (default `'solid'` when a hue `variant` is set, `'soft'` when `variant` is omitted). `button.css` and `badge.css` select every treatment from `[data-appearance]` using `--variant-*` tokens alone, so any built-in hue or custom `[data-variant='<name>']` block works across every appearance without component-specific CSS.
- **Custom variants on `Badge`:** `BadgeVariant` now accepts custom `string & {}` variant names alongside built-in hues.
- **Migration note (deprecated aliases, removed in 1.0):** Existing emphasis values on `variant` (`secondary` → `appearance="soft"`, `tertiary` → `appearance="ghost"`, `outline` → `appearance="outline"`, `link` → `appearance="link"` on `Button`; `secondary` → `appearance="soft"`, `outline` → `appearance="outline"` on `Badge`) keep rendering identically when `appearance` is omitted, are marked `@deprecated` in TypeScript docs, and warn once per alias in development.
