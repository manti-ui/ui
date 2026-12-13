import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Avatar } from '../Avatar/Avatar.js';
import { Badge } from '../Badge/Badge.js';
import { Combobox } from './Combobox.js';
import type {
  ComboboxFilter,
  ComboboxGroup,
  ComboboxItem,
} from './Combobox.js';

describe('Combobox', () => {
  it('filters options and reports the selected value', async () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        label="Country"
        items={[
          { value: 'tr', label: 'Türkiye' },
          { value: 'de', label: 'Germany' },
        ]}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Country' });
    fireEvent.click(screen.getByRole('button', { name: 'Toggle options' }));
    fireEvent.change(input, { target: { value: 'ger' } });

    await waitFor(() =>
      expect(screen.getByRole('option', { name: 'Germany' })).toBeVisible(),
    );
    expect(
      screen.queryByRole('option', { name: 'Türkiye' }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('option', { name: 'Germany' }));
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith(['de']));
  });
});

const albums = [
  { value: 'ok', label: 'OK Computer' },
  { value: 'kida', label: 'Kid A' },
  { value: 'inrainbows', label: 'In Rainbows' },
];

/** A consumer that filters remotely: `items` is replaced on every edit. */
function RemoteSearch({
  multiple,
  onValueChange,
}: {
  multiple?: boolean;
  onValueChange?: (value: string[]) => void;
}) {
  const [query, setQuery] = useState('');
  // A server match on something other than the label: every album answers
  // any query, and each answer is a fresh set of objects.
  const items = useMemo(
    () => (query ? albums.map((album) => ({ ...album })) : []),
    [query],
  );
  return (
    <Combobox
      label="Album"
      filter={false}
      items={items}
      inputValue={query}
      onInputValueChange={setQuery}
      multiple={multiple}
      onValueChange={onValueChange}
    />
  );
}

/** Focus first, as a user does: the machine ignores edits to an unfocused input. */
const type = (input: HTMLElement, text: string) => {
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: text } });
};

const optionLabels = () =>
  screen.getAllByRole('option').map((option) => option.textContent);

describe('Combobox consumer-controlled filtering', () => {
  it('reports every edit of the typed text', async () => {
    const onInputValueChange = vi.fn();
    render(
      <Combobox
        label="Album"
        items={albums}
        defaultInputValue="Ki"
        onInputValueChange={onInputValueChange}
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Album' });
    expect(input).toHaveValue('Ki');
    type(input, 'Kid');
    type(input, 'Kid ');
    await waitFor(() =>
      expect(onInputValueChange.mock.calls.map(([text]) => text)).toEqual([
        'Kid',
        'Kid ',
      ]),
    );
  });

  it.each<[string, ComboboxFilter, string[]]>([
    [
      'false renders items as given',
      false,
      ['OK Computer', 'Kid A', 'In Rainbows'],
    ],
    [
      'a function replaces the label match',
      (item, query) => item.value.startsWith(query),
      ['Kid A'],
    ],
  ])('filter: %s', async (_name, filter, expected) => {
    render(<Combobox label="Album" items={albums} filter={filter} />);
    const input = screen.getByRole('combobox', { name: 'Album' });
    type(input, 'kid');
    await waitFor(() => expect(optionLabels()).toEqual(expected));
  });

  it('shows a loading status, then the empty content, joined to the control', async () => {
    const { rerender } = render(
      <Combobox
        label="Album"
        items={[]}
        filter={false}
        loading
        emptyContent="No albums"
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Toggle options' }));
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Loading'),
    );
    expect(screen.queryByText('No albums')).not.toBeInTheDocument();

    rerender(
      <Combobox
        label="Album"
        items={[]}
        filter={false}
        emptyContent="No albums"
      />,
    );
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('No albums'),
    );
    const control = screen
      .getByRole('combobox', { name: 'Album' })
      .closest('[data-part="control"]');
    expect(control).toHaveAttribute('data-connected', 'bottom');
  });

  it('keeps the listbox closed until the query reaches minChars', async () => {
    render(<Combobox label="Album" items={albums} minChars={3} />);
    const input = screen.getByRole('combobox', { name: 'Album' });
    type(input, 'Ki');
    await waitFor(() => expect(input).toHaveValue('Ki'));
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');

    type(input, 'Kid');
    await waitFor(() =>
      expect(screen.getByRole('option', { name: 'Kid A' })).toBeVisible(),
    );
  });

  it('picks with the keyboard and keeps the pick across the next fetch', async () => {
    const onValueChange = vi.fn();
    render(<RemoteSearch onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox', { name: 'Album' });
    type(input, 'radiohead');
    await waitFor(() => expect(optionLabels()).toHaveLength(3));

    for (const name of ['OK Computer', 'Kid A']) {
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      await waitFor(() =>
        expect(screen.getByRole('option', { name })).toHaveAttribute(
          'data-highlighted',
        ),
      );
    }
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith(['kida']));
    // The pick wrote the label into the text, which fetched a new `items`.
    await waitFor(() => expect(input).toHaveValue('Kid A'));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(onValueChange).toHaveBeenLastCalledWith(['kida']);
  });

  it('picks with the pointer and keeps chip labels across fetches', async () => {
    const onValueChange = vi.fn();
    render(<RemoteSearch multiple onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox', { name: 'Album' });
    type(input, 'radiohead');
    const option = await screen.findByRole('option', { name: 'In Rainbows' });

    fireEvent.pointerDown(option);
    fireEvent.click(option);
    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith(['inrainbows']),
    );
    // Multi-select empties the text after a pick, so the next answer is empty.
    await waitFor(() => expect(input).toHaveValue(''));
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove In Rainbows' }),
    ).toBeInTheDocument();
  });
});

const labelGroups: ComboboxGroup[] = [
  { value: 'area', label: 'Area' },
  { value: 'labels', label: 'Labels' },
];

// Intentionally interleaved (Labels before Area) so tests prove declared
// `groups` order drives both rendering and keyboard traversal.
const groupedLabels: ComboboxItem[] = [
  { value: 'flaky', label: 'flaky', group: 'labels' },
  { value: 'good-first-issue', label: 'good first issue', group: 'labels' },
  { value: 'area:pipeline', label: 'pipeline', group: 'area' },
  { value: 'area:window', label: 'window', group: 'area' },
];

describe('Combobox item groups', () => {
  it('renders role="group" with accessible names in declared order, unlisted groups last, and ungrouped items bare', async () => {
    const items: ComboboxItem[] = [
      { value: 'extra-1', label: 'triage', group: 'extra topic' },
      { value: 'flaky', label: 'flaky', group: 'labels' },
      { value: 'misc', label: 'misc' },
      { value: 'other-1', label: 'spike', group: 'other' },
      { value: 'area:pipeline', label: 'pipeline', group: 'area' },
      { value: 'area:window', label: 'window', group: 'area' },
    ];
    render(
      <Combobox
        label="Ticket labels"
        items={items}
        groups={[
          { value: 'area', label: 'Area' },
          { value: 'labels', label: <span>Free labels</span> },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Toggle options' }));
    const areaGroup = await screen.findByRole('group', { name: 'Area' });
    const labelsGroup = screen.getByRole('group', { name: 'Free labels' });
    const extraGroup = screen.getByRole('group', { name: 'extra topic' });
    const otherGroup = screen.getByRole('group', { name: 'other' });

    expect(screen.getAllByRole('group')).toEqual([
      areaGroup,
      labelsGroup,
      extraGroup,
      otherGroup,
    ]);
    expect(
      within(areaGroup)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['pipeline', 'window']);
    expect(
      within(labelsGroup)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['flaky']);

    const ungrouped = screen.getByRole('option', { name: 'misc' });
    expect(ungrouped.closest('[role="group"]')).toBeNull();
  });

  it('renders no group elements when no item carries a group', async () => {
    render(
      <Combobox
        label="Ticket labels"
        items={[
          { value: 'flaky', label: 'flaky' },
          { value: 'window', label: 'window' },
        ]}
        groups={labelGroups}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Toggle options' }));
    await waitFor(() => expect(optionLabels()).toEqual(['flaky', 'window']));
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('keeps declared group order while typing and hides groups with no matching rows', async () => {
    render(
      <Combobox
        label="Ticket labels"
        items={groupedLabels}
        groups={labelGroups}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Ticket labels' });
    type(input, 'i');
    await waitFor(() =>
      expect(screen.getAllByRole('group')).toEqual([
        screen.getByRole('group', { name: 'Area' }),
        screen.getByRole('group', { name: 'Labels' }),
      ]),
    );
    expect(optionLabels()).toEqual(['pipeline', 'window', 'good first issue']);

    type(input, 'flak');
    await waitFor(() =>
      expect(screen.getAllByRole('group')).toEqual([
        screen.getByRole('group', { name: 'Labels' }),
      ]),
    );
    expect(
      screen.queryByRole('group', { name: 'Area' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Area')).not.toBeInTheDocument();

    type(input, '');
    await waitFor(() =>
      expect(screen.getAllByRole('group')).toEqual([
        screen.getByRole('group', { name: 'Area' }),
        screen.getByRole('group', { name: 'Labels' }),
      ]),
    );
  });

  it.each([false, true])(
    'moves across group boundaries with arrow keys skipping headings and selects on Enter (multiple=%s)',
    async (multiple) => {
      const onValueChange = vi.fn();
      render(
        <Combobox
          label="Ticket labels"
          items={groupedLabels}
          groups={labelGroups}
          multiple={multiple}
          onValueChange={onValueChange}
        />,
      );

      const input = screen.getByRole('combobox', { name: 'Ticket labels' });
      fireEvent.focus(input);
      fireEvent.click(screen.getByRole('button', { name: 'Toggle options' }));
      await screen.findByRole('group', { name: 'Area' });

      // Walk across Area -> Labels in rendered group order, skipping headings.
      for (const name of ['pipeline', 'window', 'flaky']) {
        fireEvent.keyDown(input, { key: 'ArrowDown' });
        await waitFor(() =>
          expect(screen.getByRole('option', { name })).toHaveAttribute(
            'data-highlighted',
          ),
        );
      }

      // ArrowUp crosses back from Labels into Area without stopping on the heading.
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      await waitFor(() =>
        expect(screen.getByRole('option', { name: 'window' })).toHaveAttribute(
          'data-highlighted',
        ),
      );

      fireEvent.keyDown(input, { key: 'ArrowDown' });
      await waitFor(() =>
        expect(screen.getByRole('option', { name: 'flaky' })).toHaveAttribute(
          'data-highlighted',
        ),
      );

      fireEvent.keyDown(input, { key: 'Enter' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(['flaky']),
      );

      if (multiple) {
        // Re-open (if closed) and pick an option from the other group too.
        if (input.getAttribute('aria-expanded') === 'false') {
          fireEvent.click(
            screen.getByRole('button', { name: 'Toggle options' }),
          );
          await screen.findByRole('group', { name: 'Area' });
        }
        fireEvent.keyDown(input, { key: 'Home' });
        await waitFor(() =>
          expect(
            screen.getByRole('option', { name: 'pipeline' }),
          ).toHaveAttribute('data-highlighted'),
        );
        fireEvent.keyDown(input, { key: 'Enter' });
        await waitFor(() =>
          expect(onValueChange).toHaveBeenLastCalledWith([
            'flaky',
            'area:pipeline',
          ]),
        );
      }
    },
  );

  it('slices maxVisibleItems in group order and counts overflow across groups', async () => {
    const items: ComboboxItem[] = [
      { value: 'flaky', label: 'flaky', group: 'labels' },
      { value: 'regression', label: 'regression', group: 'labels' },
      { value: 'urgent', label: 'urgent', group: 'labels' },
      { value: 'area:pipeline', label: 'pipeline', group: 'area' },
      { value: 'area:window', label: 'window', group: 'area' },
    ];
    const { rerender } = render(
      <Combobox
        label="Ticket labels"
        items={items}
        groups={labelGroups}
        maxVisibleItems={3}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Toggle options' }));
    await waitFor(() =>
      expect(optionLabels()).toEqual(['pipeline', 'window', 'flaky']),
    );
    expect(screen.getAllByRole('group')).toEqual([
      screen.getByRole('group', { name: 'Area' }),
      screen.getByRole('group', { name: 'Labels' }),
    ]);
    expect(
      screen.getByText('2 more. Keep typing to narrow the list.'),
    ).toBeVisible();

    rerender(
      <Combobox
        label="Ticket labels"
        items={items}
        groups={labelGroups}
        maxVisibleItems={2}
      />,
    );
    await waitFor(() => expect(optionLabels()).toEqual(['pipeline', 'window']));
    expect(screen.getAllByRole('group')).toEqual([
      screen.getByRole('group', { name: 'Area' }),
    ]);
    expect(
      screen.queryByRole('group', { name: 'Labels' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('3 more. Keep typing to narrow the list.'),
    ).toBeVisible();
  });
});

interface RichUser {
  value: string;
  label: ReactNode;
  textValue: string;
  handle: string;
  group?: string;
}

const richUsers: RichUser[] = [
  {
    value: 'ada',
    handle: '@ada',
    group: 'maintainers',
    textValue: 'Ada Lovelace',
    label: (
      <>
        <Avatar size="sm">AL</Avatar>
        <span>Ada Lovelace</span>
        <Badge>core</Badge>
      </>
    ),
  },
  {
    value: 'grace',
    handle: '@hopper',
    group: 'maintainers',
    textValue: 'Grace Hopper',
    label: (
      <>
        <Avatar size="sm">GH</Avatar>
        <span>Grace Hopper</span>
        <Badge>compiler</Badge>
      </>
    ),
  },
  {
    value: 'linus',
    handle: '@torvalds',
    group: 'contributors',
    textValue: 'Linus Torvalds',
    label: (
      <>
        <Avatar size="sm">LT</Avatar>
        <span>Linus Torvalds</span>
        <Badge>kernel</Badge>
      </>
    ),
  },
];

describe('Combobox rich option content', () => {
  it('filters by textValue, keeps input and accessible names plain text, and syncs selection with typed text', async () => {
    // Type-level contract: a non-string label without `textValue` must fail to typecheck.
    const checkInvalidItem = () => {
      // @ts-expect-error non-string label requires textValue
      const missingTextValue: ComboboxItem = {
        value: 'bad',
        label: <span>Missing textValue</span>,
      };
      return missingTextValue;
    };
    void checkInvalidItem;

    const onValueChange = vi.fn();
    render(
      <Combobox
        label="Reviewer"
        items={richUsers}
        groups={[
          { value: 'maintainers', label: 'Maintainers' },
          { value: 'contributors', label: 'Contributors' },
        ]}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Reviewer' });
    // Default filter matches textValue ('Grace Hopper'), not rendered-only badge text ('compiler').
    type(input, 'compiler');
    await waitFor(() =>
      expect(screen.queryByRole('option')).not.toBeInTheDocument(),
    );

    type(input, 'grace');
    const graceOption = await screen.findByRole('option', {
      name: 'Grace Hopper',
    });
    expect(graceOption).toBeVisible();
    expect(graceOption).toHaveTextContent('GH');
    expect(graceOption).toHaveTextContent('compiler');
    expect(
      screen.queryByRole('option', { name: 'Ada Lovelace' }),
    ).not.toBeInTheDocument();

    // Arrow navigation updates aria-activedescendant and Enter writes plain textValue into the input.
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    await waitFor(() => {
      expect(graceOption).toHaveAttribute('data-highlighted');
      expect(input).toHaveAttribute('aria-activedescendant', graceOption.id);
    });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith(['grace']));
    expect(input).toHaveValue('Grace Hopper');

    // Editing the input clears stale selection, and typing an exact textValue re-syncs it.
    type(input, 'Ada Lovelace');
    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith(['ada']),
    );
  });

  it('passes extra consumer fields typed to filter and uses textValue for multiple chips and remove buttons', async () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        label="Reviewers"
        multiple
        items={richUsers}
        filter={(item, query) => {
          const q = query.trim().toLowerCase();
          return (
            !q ||
            item.textValue.toLowerCase().includes(q) ||
            item.handle.toLowerCase().includes(q)
          );
        }}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole('combobox', { name: 'Reviewers' });
    type(input, '@torvalds');
    const linusOption = await screen.findByRole('option', {
      name: 'Linus Torvalds',
    });
    fireEvent.pointerDown(linusOption);
    fireEvent.click(linusOption);

    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith(['linus']),
    );
    const removeButton = screen.getByRole('button', {
      name: 'Remove Linus Torvalds',
    });
    expect(removeButton).toBeInTheDocument();
    expect(removeButton.closest('[data-part="chip"]')).toHaveTextContent(
      'Linus Torvalds',
    );
  });
});
