import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TreeView } from './TreeView.js';
import type { TreeNode } from './TreeView.js';

describe('TreeView', () => {
  it('expands branches, renders icon state, and reports selection', async () => {
    const onSelectionChange = vi.fn();
    render(
      <TreeView
        label="Files"
        defaultExpandedValue={['src']}
        onSelectionChange={onSelectionChange}
        icon={(node, state) => `${node.label}:${state.depth}`}
        items={[
          {
            value: 'src',
            label: 'src',
            children: [{ value: 'app', label: 'App.tsx' }],
          },
        ]}
      />,
    );

    expect(screen.getByText('src:1')).toBeInTheDocument();
    const app = screen.getByText('App.tsx');
    fireEvent.click(app);

    await waitFor(() =>
      expect(onSelectionChange).toHaveBeenCalledWith(['app']),
    );
    expect(app).toBeInTheDocument();
  });

  it('follows controlled expandedValue and selectedValue without a remount', async () => {
    const items = [
      {
        value: 'src',
        label: 'src',
        children: [{ value: 'app', label: 'App.tsx' }],
      },
      {
        value: 'docs',
        label: 'docs',
        children: [{ value: 'readme', label: 'README.md' }],
      },
    ];
    const onExpandedChange = vi.fn();
    const { rerender } = render(
      <TreeView
        label="Files"
        items={items}
        expandedValue={[]}
        selectedValue={[]}
        onExpandedChange={onExpandedChange}
      />,
    );

    const tree = screen.getByRole('tree');
    const branch = (name: string) =>
      screen.getByText(name).closest('[data-part="branch"]');
    const item = (name: string) =>
      screen.getByText(name).closest('[data-part="item"]');

    expect(branch('src')).toHaveAttribute('aria-expanded', 'false');
    expect(branch('docs')).toHaveAttribute('aria-expanded', 'false');

    rerender(
      <TreeView
        label="Files"
        items={items}
        expandedValue={['src', 'docs']}
        selectedValue={['readme']}
        onExpandedChange={onExpandedChange}
      />,
    );

    await waitFor(() =>
      expect(branch('src')).toHaveAttribute('aria-expanded', 'true'),
    );
    expect(branch('docs')).toHaveAttribute('aria-expanded', 'true');
    expect(item('README.md')).toHaveAttribute('aria-selected', 'true');
    expect(item('App.tsx')).not.toHaveAttribute('aria-selected', 'true');
    // Same DOM node: the tree updated in place rather than remounting.
    expect(screen.getByRole('tree')).toBe(tree);

    rerender(
      <TreeView
        label="Files"
        items={items}
        expandedValue={['docs']}
        selectedValue={['app']}
        onExpandedChange={onExpandedChange}
      />,
    );

    await waitFor(() =>
      expect(branch('src')).toHaveAttribute('aria-expanded', 'false'),
    );
    expect(item('App.tsx')).toHaveAttribute('aria-selected', 'true');
    expect(item('README.md')).not.toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tree')).toBe(tree);

    const control = screen
      .getByText('src')
      .closest('[data-part="branch-control"]');
    if (control == null) throw new Error('missing branch control');
    fireEvent.click(control);

    await waitFor(() =>
      expect(onExpandedChange).toHaveBeenCalledWith(['docs', 'src']),
    );
  });

  it('renders end content after text and exposes it as the row description for branches and leaves', () => {
    const items: TreeNode[] = [
      {
        value: 'queue',
        label: 'Active queue',
        children: [
          { value: 'build', label: '#253 Fix the build' },
          { value: 'plain', label: 'No status item' },
        ],
      },
    ];

    render(
      <TreeView
        label="Work"
        items={items}
        defaultExpandedValue={['queue']}
        icon={(_node, state) => (state.isBranch ? 'folder' : 'file')}
        end={(node) => {
          if (node.value === 'queue') return '2 open';
          if (node.value === 'build') return 'waiting on you';
          return null;
        }}
      />,
    );

    // Branch row: end slot is after branch-text, not aria-hidden, and wired as description.
    const branchControl = screen
      .getByText('Active queue')
      .closest<HTMLElement>('[data-part="branch-control"]');
    if (branchControl == null) throw new Error('missing branch control');

    const branchText = branchControl.querySelector('[data-part="branch-text"]');
    const branchEnd = branchControl.querySelector(
      '[data-scope="tree-view"][data-part="node-end"]',
    );
    const branchIcon = branchControl.querySelector('[data-part="node-icon"]');

    expect(branchIcon).toHaveAttribute('aria-hidden', 'true');
    expect(branchEnd).toBeInTheDocument();
    expect(branchEnd).not.toHaveAttribute('aria-hidden');
    expect(branchEnd).toHaveTextContent('2 open');
    expect(branchText?.nextElementSibling).toBe(branchEnd);
    expect(branchControl).toHaveAttribute('aria-describedby', branchEnd?.id);
    expect(branchControl).toHaveAccessibleName('Active queue');
    expect(branchControl).toHaveAccessibleDescription('2 open');

    // Leaf row with end content: name stays the title, description is the end content.
    const leafRow = screen
      .getByText('#253 Fix the build')
      .closest<HTMLElement>('[data-part="item"]');
    if (leafRow == null) throw new Error('missing leaf item');

    const leafText = leafRow.querySelector('[data-part="item-text"]');
    const leafEnd = leafRow.querySelector(
      '[data-scope="tree-view"][data-part="node-end"]',
    );
    const leafIcon = leafRow.querySelector('[data-part="node-icon"]');

    expect(leafIcon).toHaveAttribute('aria-hidden', 'true');
    expect(leafEnd).toBeInTheDocument();
    expect(leafEnd).not.toHaveAttribute('aria-hidden');
    expect(leafEnd).toHaveTextContent('waiting on you');
    expect(leafText?.nextElementSibling).toBe(leafEnd);
    expect(leafRow).toHaveAttribute('aria-describedby', leafEnd?.id);
    expect(leafRow).toHaveAccessibleName('#253 Fix the build');
    expect(leafRow).toHaveAccessibleDescription('waiting on you');

    // Leaf row where `end` returned null: no node-end and no aria-describedby.
    const plainRow = screen
      .getByText('No status item')
      .closest<HTMLElement>('[data-part="item"]');
    if (plainRow == null) throw new Error('missing plain item');

    expect(plainRow.querySelector('[data-part="node-end"]')).toBeNull();
    expect(plainRow).not.toHaveAttribute('aria-describedby');
    expect(plainRow).not.toHaveAttribute('aria-labelledby');
    expect(plainRow).toHaveAccessibleName('No status item');
  });

  it('renders an inline input label and matches typeahead against textValue', async () => {
    const items: TreeNode[] = [
      { value: 'alpha', label: 'Alpha' },
      {
        value: 'edit-row',
        label: (
          <input
            aria-label="Rename manti.md"
            defaultValue="manti.md"
            readOnly
          />
        ),
        textValue: 'manti.md',
      },
      { value: 'override', label: 'Display title', textValue: 'Zebra' },
    ];

    // Type-level contract: a non-string label without `textValue` must fail to typecheck.
    const checkInvalidNode = () => {
      // @ts-expect-error non-string label requires textValue
      const missingTextValue: TreeNode = {
        value: 'bad',
        label: <span>Missing textValue</span>,
      };
      return missingTextValue;
    };
    void checkInvalidNode;

    const first = render(<TreeView label="Files" items={items} />);

    const input = screen.getByRole('textbox', { name: 'Rename manti.md' });
    expect(input).toHaveValue('manti.md');

    const alphaRow = screen
      .getByText('Alpha')
      .closest<HTMLElement>('[data-part="item"]');
    const editRow = input.closest<HTMLElement>('[data-part="item"]');
    if (!alphaRow || !editRow) throw new Error('missing tree items');

    alphaRow.focus();
    expect(alphaRow).toHaveFocus();

    // Typing 'm' matches the inline-edited row via its `textValue`.
    fireEvent.keyDown(alphaRow, { key: 'm' });
    await waitFor(() => expect(editRow).toHaveFocus());

    // Typing inside the inline input does not trigger tree typeahead.
    input.focus();
    fireEvent.keyDown(input, { key: 'a' });
    expect(input).toHaveFocus();

    first.unmount();

    // A fresh tree (clean typeahead buffer) verifies `textValue ?? label` prefers `textValue`.
    render(<TreeView label="Files" items={items} />);
    const freshAlpha = screen
      .getByText('Alpha')
      .closest<HTMLElement>('[data-part="item"]');
    const overrideRow = screen
      .getByText('Display title')
      .closest<HTMLElement>('[data-part="item"]');
    if (!freshAlpha || !overrideRow) throw new Error('missing tree items');

    freshAlpha.focus();
    fireEvent.keyDown(freshAlpha, { key: 'z' });
    await waitFor(() => expect(overrideRow).toHaveFocus());
  });
});
