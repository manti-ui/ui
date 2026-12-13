---
'@manti-ui/react': minor
'@manti-ui/styles': patch
---

Allow rich option content (`label: ReactNode` with `textValue: string` required whenever `label` is not a string) and generic item types (`TItem`) in `Select`, `Combobox`, and `Listbox`. Every plain-text path (typeahead, Combobox filtering and selection-sync, Select trigger and hidden `<option>`, Combobox input and multi-select chips, and each option's accessible name) reads `textValue ?? label`, while `item-text` lays out rich rows with flex alignment and the existing `--manti-*-item-gap` component tokens.
