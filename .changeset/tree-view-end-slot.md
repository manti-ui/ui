---
'@manti-ui/tokens': patch
'@manti-ui/styles': patch
'@manti-ui/react': patch
---

TreeView: widen `TreeNode.label` to `ReactNode` with a `textValue` string for typeahead (required whenever `label` is not a string), and add an `end` render prop that renders trailing content inside `data-part="node-end"` linked to its row via `aria-describedby` so screen readers announce the title as the accessible name and the end content as the description. Register the `--manti-tree-view-end-gap`, `--manti-tree-view-end-offset`, and `--manti-tree-view-end-font-size` component tokens.
