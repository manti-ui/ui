import type { ComponentMeta } from '../component-meta-types';

export const meta: ComponentMeta = {
  scope: 'radio-group',
  props: [
    {
      name: 'items',
      type: 'RadioGroupItem[]',
      description:
        'The options. Each is `{ value, label, description?, icon?, disabled? }`. Descriptions are wired to the radio input via `aria-describedby`.',
    },
    {
      name: 'label',
      type: 'ReactNode',
      description: 'Optional group label.',
    },
    {
      name: 'variant',
      type: 'MantiVariant',
      default: `'primary'`,
      description: 'Active variant when an option is selected.',
    },
    {
      name: 'layout',
      type: `'list' | 'card'`,
      default: `'list'`,
      description:
        'Visual presentation of items. `card` renders each option as a selectable tile; control grid columns with `--manti-radio-group-columns`.',
    },
    {
      name: 'value',
      type: 'string',
      description: 'Controlled selected value.',
    },
    {
      name: 'defaultValue',
      type: 'string',
      description: 'Initial selected value for uncontrolled usage.',
    },
    {
      name: 'onValueChange',
      type: '(value: string) => void',
      description: 'Called whenever the selected value changes.',
    },
    {
      name: 'orientation',
      type: `'horizontal' | 'vertical'`,
      default: `'vertical'`,
      description: 'Layout direction.',
    },
    {
      name: 'name',
      type: 'string',
      description: 'Form field name.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      description: 'Disable the entire group.',
    },
    {
      name: 'style',
      type: 'CSSProperties',
      description:
        'Inline styles merged onto the root element (for example, to set `--manti-radio-group-columns`).',
    },
  ],
  anatomy: [
    { part: 'root', description: 'The group wrapper.' },
    { part: 'label', description: 'The optional group label.' },
    { part: 'item', description: 'Each selectable option row or card tile.' },
    {
      part: 'item-control',
      description: 'The radio dot rendered for each item.',
    },
    {
      part: 'item-icon',
      description: 'Optional decorative leading icon (`aria-hidden`).',
    },
    { part: 'item-text', description: 'Each item label.' },
    {
      part: 'item-description',
      description:
        'Optional supporting copy linked to the hidden radio input via `aria-describedby`.',
    },
  ],
};
