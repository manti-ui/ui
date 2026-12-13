import type { Story, StoryDefault } from '@ladle/react';

import { Avatar } from '../Avatar/Avatar.js';
import { Badge } from '../Badge/Badge.js';
import { Text } from '../Text/Text.js';
import { Listbox } from './Listbox.js';
import type { ListboxItem, ListboxProps } from './Listbox.js';

const fillings = [
  { value: 'lamb', label: 'Lamb & onion' },
  { value: 'beef', label: 'Beef & herb' },
  { value: 'pumpkin', label: 'Pumpkin' },
  { value: 'potato', label: 'Potato', disabled: true },
  { value: 'spinach', label: 'Spinach & cheese' },
];

const people: ListboxItem<{ handle: string }>[] = [
  {
    value: 'ada',
    handle: '@ada',
    textValue: 'Ada Lovelace',
    label: (
      <>
        <Avatar size="sm">AL</Avatar>
        <span
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minWidth: 0,
          }}
        >
          <Text as="span" size="sm/medium" truncate>
            Ada Lovelace
          </Text>
          <Text as="span" size="xs" emphasis="muted" truncate>
            @ada
          </Text>
        </span>
        <Badge size="sm" variant="secondary">
          Owner
        </Badge>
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
        <span
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minWidth: 0,
          }}
        >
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
    disabled: true,
    label: (
      <>
        <Avatar size="sm">MH</Avatar>
        <span
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minWidth: 0,
          }}
        >
          <Text as="span" size="sm/medium" truncate>
            Margaret Hamilton
          </Text>
          <Text as="span" size="xs" emphasis="muted" truncate>
            @hamilton · away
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
        <span
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minWidth: 0,
          }}
        >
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

export default {
  title: 'Components/Listbox',
  args: {
    items: fillings,
    label: 'Filling',
    variant: 'primary',
    selectionMode: 'single',
    defaultValue: ['beef'],
  },
  argTypes: {
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
    selectionMode: {
      control: { type: 'inline-radio' },
      options: ['single', 'multiple'],
    },
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'tertiary', 'danger', 'outline'],
    },
  },
  meta: { layout: 'centered' },
} satisfies StoryDefault<ListboxProps>;

export const Playground: Story<ListboxProps> = (args) => <Listbox {...args} />;

export const Multiple: Story<ListboxProps> = (args) => <Listbox {...args} />;
Multiple.args = {
  selectionMode: 'multiple',
  defaultValue: ['lamb', 'pumpkin'],
};

/**
 * Rich rows with leading `Avatar`, two-line `Text`, and trailing `Badge`.
 * Typeahead and accessible option names stay on each item's `textValue`.
 */
export const RichOptions: Story<ListboxProps> = (args) => (
  <div style={{ width: 'calc(var(--manti-space-16) * 5.5)' }}>
    <Listbox {...args} />
  </div>
);
RichOptions.args = {
  items: people,
  label: 'Team',
  defaultValue: ['ada'],
};
