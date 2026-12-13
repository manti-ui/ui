import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Avatar } from '../Avatar/Avatar.js';
import { Listbox } from './Listbox.js';
import type { ListboxItem } from './Listbox.js';

describe('Listbox', () => {
  it('selects an option and forwards the selected values', async () => {
    const onValueChange = vi.fn();
    render(
      <Listbox
        label="Language"
        items={[
          { value: 'tr', label: 'Turkish' },
          { value: 'en', label: 'English' },
        ]}
        onValueChange={onValueChange}
      />,
    );

    fireEvent.click(screen.getByRole('option', { name: 'English' }));

    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith(['en']));
    expect(screen.getByRole('option', { name: 'English' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('renders rich option content with plain-text accessible names, arrow navigation, and textValue typeahead', async () => {
    type MemberItem = ListboxItem<{ role: string }>;
    const members: MemberItem[] = [
      {
        value: 'ada',
        role: 'maintainer',
        textValue: 'Ada Lovelace',
        label: (
          <>
            <Avatar size="sm">AL</Avatar>
            <span>Ada Lovelace (@ada)</span>
          </>
        ),
      },
      {
        value: 'grace',
        role: 'reviewer',
        textValue: 'Grace Hopper',
        label: (
          <>
            <Avatar size="sm">GH</Avatar>
            <span>Grace Hopper (@hopper)</span>
          </>
        ),
      },
      {
        value: 'override',
        role: 'guest',
        label: 'Display title',
        textValue: 'Zora Neale',
      },
    ];

    // Type-level contract: a non-string label without `textValue` must fail to typecheck.
    const checkInvalidItem = () => {
      // @ts-expect-error non-string label requires textValue
      const missingTextValue: ListboxItem = {
        value: 'bad',
        label: <span>Missing textValue</span>,
      };
      return missingTextValue;
    };
    void checkInvalidItem;

    const onValueChange = vi.fn();
    render(
      <Listbox label="Members" items={members} onValueChange={onValueChange} />,
    );

    const listbox = screen.getByRole('listbox', { name: 'Members' });
    const adaOption = screen.getByRole('option', { name: 'Ada Lovelace' });
    const graceOption = screen.getByRole('option', { name: 'Grace Hopper' });
    const zoraOption = screen.getByRole('option', { name: 'Zora Neale' });

    expect(adaOption).toHaveTextContent('AL');
    expect(graceOption).toHaveTextContent('@hopper');
    expect(zoraOption).toHaveTextContent('Display title');

    listbox.focus();
    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    await waitFor(() => {
      expect(adaOption).toHaveAttribute('data-highlighted');
      expect(listbox).toHaveAttribute('aria-activedescendant', adaOption.id);
    });

    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    await waitFor(() => {
      expect(graceOption).toHaveAttribute('data-highlighted');
      expect(listbox).toHaveAttribute('aria-activedescendant', graceOption.id);
    });

    // Typeahead matches textValue ('Zora Neale'), not rendered content ('Display title').
    fireEvent.keyDown(listbox, { key: 'z' });
    await waitFor(() => {
      expect(zoraOption).toHaveAttribute('data-highlighted');
      expect(listbox).toHaveAttribute('aria-activedescendant', zoraOption.id);
    });

    fireEvent.keyDown(listbox, { key: 'Enter' });
    await waitFor(() =>
      expect(onValueChange).toHaveBeenCalledWith(['override']),
    );
  });
});
