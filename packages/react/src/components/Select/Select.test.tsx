import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Avatar } from '../Avatar/Avatar.js';
import { Select } from './Select.js';
import type { SelectItem } from './Select.js';

describe('Select', () => {
  it('opens its portalled listbox and selects an item', async () => {
    const onValueChange = vi.fn();
    render(
      <Select
        label="Status"
        size="sm"
        placeholder="Choose status"
        items={[
          { value: 'todo', label: 'To do' },
          { value: 'done', label: 'Done' },
        ]}
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Status' });
    fireEvent.click(trigger);
    await waitFor(() => expect(screen.getByRole('listbox')).toBeVisible());
    expect(document.querySelector('[data-part="positioner"]')).toHaveAttribute(
      'data-size',
      'sm',
    );

    fireEvent.click(screen.getByRole('option', { name: 'Done' }));
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith(['done']));
    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent(
      'Done',
    );
  });

  it('supports an accessible name without adding a layout label', () => {
    render(
      <Select
        aria-label="Code styling"
        items={[{ value: 'tailwind', label: 'Tailwind' }]}
        defaultValue={['tailwind']}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Code styling' });
    expect(trigger).toHaveAttribute('aria-label', 'Code styling');
    expect(trigger).not.toHaveAttribute('aria-labelledby');
    expect(
      trigger
        .closest('[data-part="root"]')
        ?.querySelector('[data-part="label"]'),
    ).toBeNull();
  });

  it('renders rich option content while keeping plain-text trigger, hidden options, typeahead, and accessible names', async () => {
    type UserItem = SelectItem<{ handle: string }>;
    const users: UserItem[] = [
      {
        value: 'ada',
        handle: '@ada',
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
        handle: '@hopper',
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
        handle: '@z',
        label: 'Display only',
        textValue: 'Zora Neale',
      },
    ];

    // Type-level contract: a non-string label without `textValue` must fail to typecheck.
    const checkInvalidItem = () => {
      // @ts-expect-error non-string label requires textValue
      const missingTextValue: SelectItem = {
        value: 'bad',
        label: <span>Missing textValue</span>,
      };
      return missingTextValue;
    };
    void checkInvalidItem;

    const onValueChange = vi.fn();
    render(
      <Select
        label="Assignee"
        items={users}
        defaultValue={['ada']}
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Assignee' });
    // Trigger shows plain textValue rather than avatar initials or handle.
    expect(trigger).toHaveTextContent('Ada Lovelace');
    expect(trigger).not.toHaveTextContent('@ada');

    // Hidden native <select> carries plain-text <option> labels.
    const hiddenOptions = Array.from(
      document.querySelectorAll<HTMLOptionElement>('select option'),
    ).map((option) => option.textContent);
    expect(hiddenOptions).toEqual([
      'Ada Lovelace',
      'Grace Hopper',
      'Zora Neale',
    ]);

    fireEvent.click(trigger);
    const listbox = await screen.findByRole('listbox');
    expect(listbox).toBeVisible();

    // Rich content renders inside the option while its accessible name stays textValue.
    const graceOption = screen.getByRole('option', { name: 'Grace Hopper' });
    expect(graceOption).toHaveTextContent('GH');
    expect(graceOption).toHaveTextContent('@hopper');
    const zoraOption = screen.getByRole('option', { name: 'Zora Neale' });
    expect(zoraOption).toHaveTextContent('Display only');

    // Arrow-key navigation keeps aria-activedescendant synchronized on the listbox.
    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    await waitFor(() => {
      expect(graceOption).toHaveAttribute('data-highlighted');
      expect(listbox).toHaveAttribute('aria-activedescendant', graceOption.id);
    });

    // Typeahead matches textValue ('Zora Neale'), not rendered content ('Display only').
    fireEvent.keyDown(listbox, { key: 'z' });
    await waitFor(() => {
      expect(zoraOption).toHaveAttribute('data-highlighted');
      expect(listbox).toHaveAttribute('aria-activedescendant', zoraOption.id);
    });

    fireEvent.keyDown(listbox, { key: 'Enter' });
    await waitFor(() =>
      expect(onValueChange).toHaveBeenCalledWith(['override']),
    );
    expect(trigger).toHaveTextContent('Zora Neale');
  });
});
