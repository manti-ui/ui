import type { ComponentMeta } from '../component-meta-types';

export const meta: ComponentMeta = {
  scope: 'color-swatch-picker',
  props: [
    {
      name: 'items',
      type: 'ColorSwatchPickerItem[]',
      description:
        'The swatches in reading order. Each item is { color, colorName? }: color is any CSS color string (also the option value); optional colorName replaces the generated name for screen readers and typeahead.',
    },
    {
      name: 'value',
      type: 'string | null',
      description:
        'Controlled selected color string; pass null to select nothing.',
    },
    {
      name: 'defaultValue',
      type: 'string | null',
      description:
        'Initial selected color for uncontrolled usage. When omitted, nothing is selected until the user picks a swatch.',
    },
    {
      name: 'onValueChange',
      type: '(value: string) => void',
      description: 'Called with the newly selected color string.',
    },
    {
      name: 'layout',
      type: `'grid' | 'stack'`,
      default: `'grid'`,
      description:
        'grid wraps swatches into rows of columns; stack keeps them in one line.',
    },
    {
      name: 'columns',
      type: 'number',
      description:
        'Swatches per row in the grid layout. Defaults to all items, up to 8.',
    },
    {
      name: 'orientation',
      type: `'horizontal' | 'vertical'`,
      default: `'vertical'`,
      description:
        'Direction of the stack layout. Ignored in grid layout, which always reads row by row.',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description:
        'Swatch size, gap, radius, and label typography from the shared sm | md | lg channel. Forwarded to each nested ColorSwatch.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      description: 'Disable the entire picker.',
    },
    {
      name: 'label',
      type: 'ReactNode',
      description:
        'Visible label rendered above the swatches; names the listbox via aria-labelledby.',
    },
    {
      name: 'aria-label',
      type: 'string',
      description:
        'Accessible name for the listbox when no visible label is provided. Defaults to "Color swatches".',
    },
    {
      name: 'id',
      type: 'string',
      description:
        'Custom base ID for the listbox machine and ARIA attributes.',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class applied to the root element.',
    },
  ],
  anatomy: [
    {
      part: 'root',
      description: 'The picker wrapper carrying data-layout and data-size.',
    },
    {
      part: 'label',
      description: 'Optional visible <label> rendered above the swatches.',
    },
    {
      part: 'content',
      description:
        'The focusable role="listbox" container managing aria-activedescendant, grid/stack layout, arrow navigation, and typeahead.',
    },
    {
      part: 'item',
      description:
        'A role="option" frame wrapping a nested ColorSwatch; draws the outer selection ring, hover border, and focus-visible outline.',
    },
  ],
};
