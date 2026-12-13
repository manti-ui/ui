import type { Story, StoryDefault } from '@ladle/react';

import { Avatar } from '../Avatar/Avatar.js';
import { Text } from '../Text/Text.js';
import { Select } from './Select.js';
import type { SelectItem, SelectProps } from './Select.js';

const regions = [
  { value: 'kayseri', label: 'Kayseri' },
  { value: 'bukhara', label: 'Bukhara' },
  { value: 'kashgar', label: 'Kashgar' },
  { value: 'yerevan', label: 'Yerevan' },
  { value: 'sarajevo', label: 'Sarajevo' },
];

const people: SelectItem<{ handle: string }>[] = [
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
  title: 'Components/Select',
  args: {
    items: regions,
    label: 'Region',
    placeholder: 'Pick a region…',
    variant: 'default',
    size: 'md',
    multiple: false,
  },
  argTypes: {
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
    variant: {
      control: { type: 'select' },
      options: ['default', 'fill'],
    },
  },
  meta: { layout: 'centered' },
} satisfies StoryDefault<SelectProps>;

export const Playground: Story<SelectProps> = (args) => <Select {...args} />;

export const Filled: Story<SelectProps> = (args) => <Select {...args} />;
Filled.args = { variant: 'fill', label: undefined, 'aria-label': 'Region' };

export const Multiple: Story<SelectProps> = (args) => <Select {...args} />;
Multiple.args = {
  multiple: true,
  label: 'Regions',
  defaultValue: ['kayseri', 'kashgar'],
};

/**
 * Rich option rows with `Avatar` and two-line `Text` labels. The trigger,
 * typeahead, hidden `<option>`, and accessible names stay on each item's
 * plain-text `textValue`.
 */
export const RichOptions: Story<SelectProps> = (args) => (
  <div style={{ width: 'calc(var(--manti-space-16) * 5)' }}>
    <Select {...args} />
  </div>
);
RichOptions.args = {
  items: people,
  label: 'Assignee',
  placeholder: 'Assign someone…',
  defaultValue: ['ada'],
};

export const States: Story<SelectProps> = (args) => (
  <div style={{ display: 'grid', gap: '1rem', width: 460 }}>
    <Select {...args} label="Default" />
    <Select {...args} label="Invalid" invalid />
    <Select {...args} label="Disabled" disabled />
  </div>
);
