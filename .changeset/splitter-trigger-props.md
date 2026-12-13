---
'@manti-ui/react': patch
---

`Splitter` now accepts `getTriggerProps?: (id: string) => SplitterTriggerProps | undefined`, called with each boundary's `"<before>:<after>"` trigger id and merged onto its resize trigger with Zag's `mergeProps`. Consumers can override `tabIndex` (for example `tabIndex: -1` to keep dividers out of the Tab order at rest while staying draggable and programmatically focusable), attach a `ref`, set `aria-label`, or chain event handlers. Default behavior without `getTriggerProps` is unchanged.
