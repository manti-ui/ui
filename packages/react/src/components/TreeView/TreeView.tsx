import { useId, useMemo } from 'react';
import type { ReactNode } from 'react';
import { treeView } from '@manti-ui/folds';
import type { MantiVariant } from '@manti-ui/tokens';
import { normalizeProps, useMachine } from '@zag-js/react';

import { cx } from '../../internal/props.js';

interface TreeNodeBase {
  value: string;
  children?: TreeNode[];
}

export type TreeNode =
  | (TreeNodeBase & {
      /** Visible label. Plain strings also feed typeahead unless `textValue` overrides them. */
      label: string;
      /** Plain-text value used for typeahead. Optional when `label` is a string. */
      textValue?: string;
    })
  | (TreeNodeBase & {
      /** Visible label (for example, an inline input). Requires `textValue` for typeahead. */
      label: ReactNode;
      /** Plain-text value used for typeahead. Required whenever `label` is not a string. */
      textValue: string;
    });

/** State passed to the `icon` and `end` render props so they can vary per node. */
export interface TreeNodeState {
  /** Whether the node has children. */
  isBranch: boolean;
  /** Whether a branch is currently expanded. */
  expanded: boolean;
  /** Whether the node is selected. */
  selected: boolean;
  /** Whether the node currently holds roving focus. */
  focused: boolean;
  /** Zero-based nesting depth. */
  depth: number;
}

export interface TreeViewProps {
  /** Top-level nodes. Branches carry a `children` array. */
  items: TreeNode[];
  /** Optional label above the tree. */
  label?: ReactNode;
  /** Selected-node variant. */
  variant?: MantiVariant;
  /**
   * Render an icon before each node's label, e.g. folder/file icons. Receives
   * the node and its live state so the icon can react to expansion/selection.
   */
  icon?: (node: TreeNode, state: TreeNodeState) => ReactNode;
  /**
   * Render content at the trailing edge of each row, after the label (e.g. a
   * status word or badge). Not `aria-hidden`; tied to the row via
   * `aria-describedby` so the row's accessible name stays its title and the
   * end content is announced as its description.
   */
  end?: (node: TreeNode, state: TreeNodeState) => ReactNode;
  /** Single or multiple selection. */
  selectionMode?: 'single' | 'multiple';
  /**
   * Controlled values of the expanded branches. Pair with `onExpandedChange`
   * to let the parent own which rows are open.
   */
  expandedValue?: string[];
  /** Values of branches expanded by default, for uncontrolled usage. */
  defaultExpandedValue?: string[];
  /** Called whenever a branch opens or closes, with the new expanded values. */
  onExpandedChange?: (value: string[]) => void;
  /**
   * Controlled values of the selected nodes. Pair with `onSelectionChange` to
   * let the parent own the selection.
   */
  selectedValue?: string[];
  /** Values selected by default, for uncontrolled usage. */
  defaultSelectedValue?: string[];
  /** Called whenever the selection changes. */
  onSelectionChange?: (value: string[]) => void;
  id?: string;
  className?: string;
}

const chevron = (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path
      d="M5 3l4 4-4 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** A nested, keyboard-navigable tree backed by the Zag.js tree-view machine. */
export function TreeView({
  items,
  label,
  variant = 'primary',
  icon,
  end,
  selectionMode = 'single',
  expandedValue,
  defaultExpandedValue,
  onExpandedChange,
  selectedValue,
  defaultSelectedValue,
  onSelectionChange,
  id,
  className,
}: TreeViewProps) {
  const autoId = useId();
  const resolvedId = id ?? autoId;
  const collection = useMemo(
    () =>
      treeView.collection<TreeNode>({
        rootNode: { value: 'ROOT', label: '', children: items },
        nodeToValue: (node) => node.value,
        nodeToString: (node) =>
          node.textValue ?? (typeof node.label === 'string' ? node.label : ''),
        nodeToChildren: (node) => node.children ?? [],
      }),
    [items],
  );
  const service = useMachine(treeView.machine, {
    id: resolvedId,
    collection,
    selectionMode,
    expandedValue,
    defaultExpandedValue,
    onExpandedChange: onExpandedChange
      ? (details) => onExpandedChange(details.expandedValue)
      : undefined,
    selectedValue,
    defaultSelectedValue,
    onSelectionChange: onSelectionChange
      ? (details) => onSelectionChange(details.selectedValue)
      : undefined,
  });
  const api = treeView.connect(service, normalizeProps);

  const getNodeRenderState = (nodeProps: {
    node: TreeNode;
    indexPath: number[];
  }): TreeNodeState => {
    const state = api.getNodeState(nodeProps);
    return {
      isBranch: state.isBranch,
      expanded: state.expanded,
      selected: state.selected,
      focused: state.focused,
      depth: state.depth,
    };
  };

  const renderIcon = (
    node: TreeNode,
    nodeProps: { node: TreeNode; indexPath: number[] },
  ): ReactNode => {
    if (!icon) return null;
    const rendered = icon(node, getNodeRenderState(nodeProps));
    if (rendered == null) return null;
    return (
      <span data-scope="tree-view" data-part="node-icon" aria-hidden="true">
        {rendered}
      </span>
    );
  };

  const resolveEnd = (
    node: TreeNode,
    nodeProps: { node: TreeNode; indexPath: number[] },
  ): ReactNode | null => {
    if (!end) return null;
    const rendered = end(node, getNodeRenderState(nodeProps));
    if (
      rendered === null ||
      rendered === undefined ||
      typeof rendered === 'boolean' ||
      rendered === ''
    ) {
      return null;
    }
    return rendered;
  };

  const renderNode = (node: TreeNode, indexPath: number[]): ReactNode => {
    const nodeProps = { node, indexPath };
    const endContent = resolveEnd(node, nodeProps);
    const hasEnd = endContent !== null;
    const pathKey = indexPath.join('-');
    const textId = hasEnd ? `tree:${resolvedId}:text:${pathKey}` : undefined;
    const endId = hasEnd ? `tree:${resolvedId}:end:${pathKey}` : undefined;
    // Link `aria-labelledby` to the text part and `aria-describedby` to `node-end`
    // so the row's accessible name stays its title while the trailing slot is read
    // as its description (https://github.com/manti-ui/ui/issues/138#issuecomment-7441895698).
    const rowAria = hasEnd
      ? { 'aria-labelledby': textId, 'aria-describedby': endId }
      : undefined;
    const textIdProp = hasEnd ? { id: textId } : undefined;
    const endSlot = hasEnd ? (
      <span id={endId} data-scope="tree-view" data-part="node-end">
        {endContent}
      </span>
    ) : null;

    const children = node.children;
    if (children != null && children.length > 0) {
      return (
        <div key={node.value} {...api.getBranchProps(nodeProps)}>
          <div {...api.getBranchControlProps(nodeProps)} {...rowAria}>
            <span {...api.getBranchIndicatorProps(nodeProps)}>{chevron}</span>
            {renderIcon(node, nodeProps)}
            <span {...api.getBranchTextProps(nodeProps)} {...textIdProp}>
              {node.label}
            </span>
            {endSlot}
          </div>
          <div {...api.getBranchContentProps(nodeProps)}>
            {children.map((child, index) =>
              renderNode(child, [...indexPath, index]),
            )}
          </div>
        </div>
      );
    }
    return (
      <div key={node.value} {...api.getItemProps(nodeProps)} {...rowAria}>
        {renderIcon(node, nodeProps)}
        <span {...api.getItemTextProps(nodeProps)} {...textIdProp}>
          {node.label}
        </span>
        {endSlot}
      </div>
    );
  };

  return (
    <div
      {...api.getRootProps()}
      data-variant={variant}
      className={cx(className)}
    >
      {label != null && <h3 {...api.getLabelProps()}>{label}</h3>}
      <div {...api.getTreeProps()}>
        {items.map((node, index) => renderNode(node, [index]))}
      </div>
    </div>
  );
}
