---
'@manti-ui/tokens': patch
'@manti-ui/styles': patch
'@manti-ui/react': patch
---

Extend the type scale with `6xl`–`9xl` display stops (`3.75rem`, `4.5rem`, `6rem`, `8rem`, emitted as `calc(var(--manti-text-base) * 3.75 | 4.5 | 6 | 8)` into `--manti-text-6xl` through `--manti-text-9xl` and bridged onto Tailwind's `--text-6xl`…`--text-9xl`) and add `textStyle?: TextStyle` (`'label'`) on `Text`, rendering `data-text-style="label"` with uppercase text and `var(--manti-tracking-widest)` tracking that composes with `size`, `emphasis`, and `variant`. `TextScale`, `TextSize`, `Text`, and `Heading` accept `6xl`–`9xl` with and without `/weight` suffixes.
