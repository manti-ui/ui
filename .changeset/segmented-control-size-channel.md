---
'@manti-ui/styles': patch
---

`SegmentedControl`: `--manti-segmented-control-height` now defaults to `var(--manti-size-control-height, var(--manti-control-height-md))` across `sm` (`1.8rem`), `md` (`2.2rem`), and `lg` (`2.7rem`) instead of bare per-size literals, and is declared on the `root` part so `rootProps.style`, `className`, and `[data-part='root']` overrides take effect alongside `[data-part='item']`. Shared `--manti-control-height-*` tokens are unchanged; apps needing a 44px touch target override `--manti-segmented-control-height` or `--manti-control-height-lg`.
