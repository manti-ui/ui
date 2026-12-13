import type { ComponentMeta } from '../component-meta-types';

export const meta: ComponentMeta = {
  scope: 'listbox',
  props: [
    {
      name: 'items',
      type: 'TItem[]',
      description:
        'The options (TItem extends ListboxItem). Each item is { value, label, textValue?, disabled? } plus any extra consumer fields. label accepts any ReactNode; supply a plain-text textValue whenever label is not a string for typeahead and the option’s accessible name.',
    },
    {
      name: 'label',
      type: 'ReactNode',
      description: 'Optional label rendered above the list.',
    },
    {
      name: 'variant',
      type: 'MantiVariant',
      default: `'primary'`,
      description: 'Variant applied to the selected item.',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description: 'Row rhythm: type, padding, and icon size.',
    },
    {
      name: 'selectionMode',
      type: `'single' | 'multiple'`,
      default: `'single'`,
      description: 'Whether one or several items can be selected.',
    },
    {
      name: 'value',
      type: 'string[]',
      description: 'Controlled selected values.',
    },
    {
      name: 'defaultValue',
      type: 'string[]',
      description: 'Initial selected values for uncontrolled usage.',
    },
    {
      name: 'onValueChange',
      type: '(value: string[]) => void',
      description: 'Called whenever the selection changes.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      description: 'Disable the whole list.',
    },
  ],
  anatomy: [
    {
      part: 'root',
      description: 'The list wrapper carrying scope, variant, and state.',
    },
    {
      part: 'label',
      description: 'Optional label above the list.',
    },
    {
      part: 'content',
      description: 'The scrollable `<ul>` holding the options.',
    },
    {
      part: 'item',
      description: 'A single selectable option.',
    },
    {
      part: 'item-text',
      description: 'The option label content.',
    },
    {
      part: 'item-indicator',
      description: 'The checkmark shown on selected items.',
    },
  ],
};
