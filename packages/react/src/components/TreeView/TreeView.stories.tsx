import { useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';

import { TreeView } from './TreeView.js';
import type { TreeNode, TreeViewProps } from './TreeView.js';
import { Badge } from '../Badge/Badge.js';
import { Button } from '../Button/Button.js';
import { Input } from '../Input/Input.js';
import { Text } from '../Text/Text.js';

const tree: TreeNode[] = [
  {
    value: 'recipes',
    label: 'recipes',
    children: [
      {
        value: 'steamed',
        label: 'steamed',
        children: [
          { value: 'manti', label: 'manti.md' },
          { value: 'momo', label: 'momo.md' },
        ],
      },
      {
        value: 'boiled',
        label: 'boiled',
        children: [{ value: 'pelmeni', label: 'pelmeni.md' }],
      },
    ],
  },
  {
    value: 'sauces',
    label: 'sauces',
    children: [
      { value: 'yogurt', label: 'garlic-yogurt.md' },
      { value: 'chili-oil', label: 'chili-oil.md' },
    ],
  },
  { value: 'README', label: 'README.md' },
];

const folder = (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M1.75 4.5c0-.69.56-1.25 1.25-1.25h2.84c.4 0 .77.18 1 .5l.66.86c.24.31.6.49 1 .49h4.5c.69 0 1.25.56 1.25 1.25v5.4c0 .69-.56 1.25-1.25 1.25H3c-.69 0-1.25-.56-1.25-1.25V4.5Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

const file = (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M4 1.75h4.3c.27 0 .52.1.71.3l3.2 3.2c.19.18.29.43.29.7v8c0 .69-.56 1.25-1.25 1.25H4c-.69 0-1.25-.56-1.25-1.25V3c0-.69.56-1.25 1.25-1.25Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 2v3c0 .41.34.75.75.75h3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default {
  title: 'Components/TreeView',
  args: {
    items: tree,
    label: 'Cookbook',
    variant: 'primary',
    selectionMode: 'single',
    defaultExpandedValue: ['recipes', 'steamed'],
  },
  argTypes: {
    selectionMode: {
      control: { type: 'inline-radio' },
      options: ['single', 'multiple'],
    },
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'tertiary', 'danger', 'outline'],
    },
  },
  meta: { layout: 'padded' },
} satisfies StoryDefault<TreeViewProps>;

export const Playground: Story<TreeViewProps> = (args) => (
  <TreeView {...args} />
);

export const MultiSelect: Story<TreeViewProps> = (args) => (
  <TreeView {...args} />
);
MultiSelect.args = {
  selectionMode: 'multiple',
  defaultSelectedValue: ['manti', 'momo'],
};

export const WithIcons: Story<TreeViewProps> = (args) => <TreeView {...args} />;
WithIcons.args = {
  icon: (_node, { isBranch }) => (isBranch ? folder : file),
};

const branchValues = (nodes: TreeNode[]): string[] =>
  nodes.flatMap((node) =>
    node.children != null && node.children.length > 0
      ? [node.value, ...branchValues(node.children)]
      : [],
  );

/**
 * The parent owns the open and selected rows. The buttons change
 * `expandedValue` directly, so the tree updates without a remount and keeps
 * its focus.
 */
export const Controlled: Story<TreeViewProps> = (args) => {
  const [expanded, setExpanded] = useState<string[]>(['recipes']);
  const [selected, setSelected] = useState<string[]>(['manti']);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--manti-space-3)',
      }}
    >
      <div style={{ display: 'flex', gap: 'var(--manti-space-2)' }}>
        <Button size="sm" onClick={() => setExpanded(branchValues(tree))}>
          Expand all
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setExpanded([])}>
          Collapse all
        </Button>
      </div>
      <TreeView
        {...args}
        expandedValue={expanded}
        onExpandedChange={setExpanded}
        selectedValue={selected}
        onSelectionChange={setSelected}
      />
      <Text size="sm" emphasis="muted">
        Expanded: {expanded.length > 0 ? expanded.join(', ') : 'none'} ·
        Selected: {selected.length > 0 ? selected.join(', ') : 'none'}
      </Text>
    </div>
  );
};
Controlled.args = {
  defaultExpandedValue: undefined,
};

const statusItems: TreeNode[] = [
  {
    value: 'queue',
    label: 'Active queue',
    children: [
      {
        value: 'build',
        label:
          '#253 Fix the intermittent build failure on release verification runners',
      },
      { value: 'tokens', label: '#248 Audit component token coverage' },
    ],
  },
  {
    value: 'shipped',
    label: 'Shipped',
    children: [
      { value: 'controlled', label: '#137 Controlled expansion and selection' },
    ],
  },
  { value: 'notes', label: 'Release notes' },
];

const statusEnd = (node: TreeNode) => {
  switch (node.value) {
    case 'queue':
      return (
        <Badge size="sm" variant="secondary">
          2 open
        </Badge>
      );
    case 'build':
      return (
        <Badge size="sm" variant="primary" dot>
          waiting on you
        </Badge>
      );
    case 'tokens':
      return 'in review';
    case 'shipped':
      return '1 done';
    case 'controlled':
      return (
        <Badge size="sm" variant="success">
          merged
        </Badge>
      );
    default:
      return null;
  }
};

/**
 * Trailing status rendered through `end` for both branches and leaves. Each
 * status stays pinned to the trailing edge when a long title truncates, and is
 * linked to its row via `aria-describedby` so screen readers announce it as
 * the row's description.
 */
export const WithEndSlot: Story<TreeViewProps> = (args) => (
  <div style={{ maxWidth: 'calc(var(--manti-space-16) * 7)' }}>
    <TreeView {...args} />
  </div>
);
WithEndSlot.args = {
  items: statusItems,
  label: 'Work queue',
  icon: (_node, { isBranch }) => (isBranch ? folder : file),
  end: statusEnd,
  defaultExpandedValue: ['queue', 'shipped'],
  defaultSelectedValue: ['tokens'],
};

interface EditableEntry {
  value: string;
  name: string;
  children?: EditableEntry[];
}

const initialEntries: EditableEntry[] = [
  {
    value: 'recipes',
    name: 'recipes',
    children: [
      { value: 'manti', name: 'manti.md' },
      { value: 'momo', name: 'momo.md' },
      { value: 'pelmeni', name: 'pelmeni.md' },
    ],
  },
  { value: 'README', name: 'README.md' },
];

const renameEntry = (
  entries: EditableEntry[],
  target: string,
  nextName: string,
): EditableEntry[] =>
  entries.map((entry) => ({
    ...entry,
    name: entry.value === target ? nextName : entry.name,
    children: entry.children
      ? renameEntry(entry.children, target, nextName)
      : undefined,
  }));

/**
 * `TreeNode.label` accepts any `ReactNode` paired with `textValue` for
 * typeahead, allowing an inline input to edit a row in place while the rest of
 * the tree remains intact.
 */
export const InlineEdit: Story<TreeViewProps> = (args) => {
  const [entries, setEntries] = useState<EditableEntry[]>(initialEntries);
  const [editing, setEditing] = useState<string | null>('manti');
  const [draft, setDraft] = useState<string>('manti.md');

  const commit = () => {
    if (editing == null) return;
    const trimmed = draft.trim();
    if (trimmed.length > 0) {
      setEntries((prev) => renameEntry(prev, editing, trimmed));
    }
    setEditing(null);
  };

  const cancel = () => {
    setEditing(null);
  };

  const startEdit = (value: string, name: string) => {
    setEditing(value);
    setDraft(name);
  };

  const toTreeNodes = (list: EditableEntry[]): TreeNode[] =>
    list.map((entry) => ({
      value: entry.value,
      textValue: entry.name,
      label:
        editing === entry.value ? (
          <Input
            size="sm"
            fullWidth
            value={draft}
            aria-label={`Rename ${entry.name}`}
            onChange={(event) => setDraft(event.target.value)}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                commit();
              } else if (event.key === 'Escape') {
                event.preventDefault();
                cancel();
              }
            }}
          />
        ) : (
          entry.name
        ),
      children: entry.children ? toTreeNodes(entry.children) : undefined,
    }));

  const mantiName =
    entries[0]?.children?.find((entry) => entry.value === 'manti')?.name ??
    'manti.md';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--manti-space-3)',
        maxWidth: 'calc(var(--manti-space-16) * 6)',
      }}
    >
      <div style={{ display: 'flex', gap: 'var(--manti-space-2)' }}>
        {editing == null ? (
          <Button size="sm" onClick={() => startEdit('manti', mantiName)}>
            Edit {mantiName}
          </Button>
        ) : (
          <>
            <Button size="sm" onClick={commit}>
              Save
            </Button>
            <Button size="sm" variant="secondary" onClick={cancel}>
              Cancel
            </Button>
          </>
        )}
      </div>
      <TreeView
        {...args}
        items={toTreeNodes(entries)}
        icon={(_node, { isBranch }) => (isBranch ? folder : file)}
        end={(node) => (editing === node.value ? 'editing' : null)}
        defaultExpandedValue={['recipes']}
      />
      <Text size="sm" emphasis="muted">
        Press Enter to save or Escape to cancel. Keyboard typeahead continues to
        match each node&apos;s textValue.
      </Text>
    </div>
  );
};
InlineEdit.args = {
  label: 'Cookbook',
  defaultExpandedValue: undefined,
};
