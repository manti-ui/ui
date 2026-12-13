---
'@manti-ui/tokens': patch
'@manti-ui/styles': patch
'@manti-ui/react': patch
---

Combobox: add item groups via `ComboboxItem.group` and `ComboboxProps.groups` (`ComboboxGroup[]`), rendering each named group as `role="group"` labelled by its heading (`api.getItemGroupProps` / `api.getItemGroupLabelProps`) in declared display order with `maxVisibleItems` slicing in group order. Style `item-group` and `item-group-label` from typography and spacing tokens and register the `--manti-combobox-group-gap`, `--manti-combobox-group-label-padding-y`, `--manti-combobox-group-label-padding-x`, and `--manti-combobox-group-label-font-size` component tokens.
