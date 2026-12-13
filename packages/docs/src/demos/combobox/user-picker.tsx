import type { ReactNode } from 'react';
import { Avatar, Combobox, Text } from '@manti-ui/react';

interface UserOption {
  value: string;
  label: ReactNode;
  textValue: string;
  handle: string;
}

const users: UserOption[] = [
  {
    value: 'ada',
    handle: '@ada',
    textValue: 'Ada Lovelace',
    label: (
      <>
        <Avatar size="sm">AL</Avatar>
        <span className="combobox-option-meta">
          <Text as="span" size="sm/medium" truncate>
            Ada Lovelace
          </Text>
          <Text as="span" size="xs" emphasis="muted" truncate>
            @ada
          </Text>
        </span>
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
        <span className="combobox-option-meta">
          <Text as="span" size="sm/medium" truncate>
            Grace Hopper
          </Text>
          <Text as="span" size="xs" emphasis="muted" truncate>
            @hopper
          </Text>
        </span>
      </>
    ),
  },
  {
    value: 'margaret',
    handle: '@hamilton',
    textValue: 'Margaret Hamilton',
    label: (
      <>
        <Avatar size="sm">MH</Avatar>
        <span className="combobox-option-meta">
          <Text as="span" size="sm/medium" truncate>
            Margaret Hamilton
          </Text>
          <Text as="span" size="xs" emphasis="muted" truncate>
            @hamilton
          </Text>
        </span>
      </>
    ),
  },
  {
    value: 'linus',
    handle: '@torvalds',
    textValue: 'Linus Torvalds',
    label: (
      <>
        <Avatar size="sm">LT</Avatar>
        <span className="combobox-option-meta">
          <Text as="span" size="sm/medium" truncate>
            Linus Torvalds
          </Text>
          <Text as="span" size="xs" emphasis="muted" truncate>
            @torvalds
          </Text>
        </span>
      </>
    ),
  },
];

export default function ComboboxUserPicker() {
  return (
    <div className="combobox-field">
      <Combobox
        items={users}
        label="Assignee"
        placeholder="Search by name or @handle…"
        defaultValue={['ada']}
        filter={(item, query) => {
          const q = query.trim().toLowerCase();
          return (
            !q ||
            item.textValue.toLowerCase().includes(q) ||
            item.handle.toLowerCase().includes(q)
          );
        }}
      />
    </div>
  );
}
