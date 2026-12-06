import { useState } from 'react';
import type { Story, StoryDefault } from '@ladle/react';

import { Text } from '../Text/Text.js';
import { ColorSwatchPicker } from './ColorSwatchPicker.js';
import type {
  ColorSwatchPickerItem,
  ColorSwatchPickerProps,
} from './ColorSwatchPicker.js';

const palette: ColorSwatchPickerItem[] = [
  { color: '#dc2626' },
  { color: '#ea580c' },
  { color: '#d97706' },
  { color: '#65a30d' },
  { color: '#16a34a' },
  { color: '#0d9488' },
  { color: '#0284c7' },
  { color: '#2563eb' },
  { color: '#7c3aed' },
  { color: '#c026d3' },
  { color: '#db2777' },
  { color: '#475569' },
];

export default {
  title: 'Components/ColorSwatchPicker',
  args: {
    items: palette,
    defaultValue: '#2563eb',
    layout: 'grid',
    columns: 6,
    orientation: 'horizontal',
    size: 'md',
    disabled: false,
  },
  argTypes: {
    layout: {
      control: { type: 'inline-radio' },
      options: ['grid', 'stack'],
    },
    orientation: {
      control: { type: 'inline-radio' },
      options: ['horizontal', 'vertical'],
    },
    size: {
      control: { type: 'inline-radio' },
      options: ['sm', 'md', 'lg'],
    },
  },
  meta: { layout: 'centered' },
} satisfies StoryDefault<ColorSwatchPickerProps>;

const column = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--manti-space-4)',
} as const;

export const Playground: Story<ColorSwatchPickerProps> = (args) => (
  <ColorSwatchPicker {...args} />
);

/** Arrow keys move in two dimensions, Home and End jump to the ends, Space or
 * Enter selects, and typing the start of a color name moves to it. */
export const Grid: Story<ColorSwatchPickerProps> = (args) => (
  <ColorSwatchPicker {...args} layout="grid" label="Accent color" />
);

export const Stack: Story<ColorSwatchPickerProps> = ({ size }) => (
  <div style={column}>
    <ColorSwatchPicker
      items={palette.slice(0, 6)}
      layout="stack"
      orientation="horizontal"
      size={size}
      label="Horizontal"
    />
    <ColorSwatchPicker
      items={palette.slice(0, 4)}
      layout="stack"
      orientation="vertical"
      size={size}
      label="Vertical"
    />
  </div>
);

export const Sizes: Story<ColorSwatchPickerProps> = ({ items }) => (
  <div style={column}>
    <ColorSwatchPicker items={items} columns={6} size="sm" label="Small" />
    <ColorSwatchPicker items={items} columns={6} size="md" label="Medium" />
    <ColorSwatchPicker items={items} columns={6} size="lg" label="Large" />
  </div>
);

/** No `value` and no `defaultValue`: no swatch is selected until one is
 * picked. */
export const EmptyStart: Story<ColorSwatchPickerProps> = ({ items, size }) => (
  <ColorSwatchPicker items={items} columns={6} size={size} label="Pick one" />
);

export const Controlled: Story<ColorSwatchPickerProps> = ({ items, size }) => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div style={column}>
      <ColorSwatchPicker
        items={items}
        columns={6}
        size={size}
        value={value}
        onValueChange={setValue}
        label="Label color"
      />
      <Text size="sm" emphasis="muted">
        Selected: {value ?? 'none'}
      </Text>
    </div>
  );
};

export const Disabled: Story<ColorSwatchPickerProps> = ({ items, size }) => (
  <ColorSwatchPicker
    items={items}
    columns={6}
    size={size}
    defaultValue="#16a34a"
    disabled
    label="Locked palette"
  />
);

/** White, near-white and black fills: the two selected rings keep the cue
 * visible on each. */
export const PaleFills: Story<ColorSwatchPickerProps> = ({ size }) => (
  <ColorSwatchPicker
    items={[
      { color: '#ffffff' },
      { color: '#fdf6e3' },
      { color: '#f1f5f9' },
      { color: '#808080' },
      { color: '#111111' },
      { color: '#000000' },
    ]}
    layout="stack"
    orientation="horizontal"
    size={size}
    defaultValue="#ffffff"
    label="Paper"
  />
);

/** `colorName` replaces the generated name, for the swatch and for
 * typeahead: type "s" to reach "Sunset". */
export const ColorNameOverride: Story<ColorSwatchPickerProps> = ({ size }) => (
  <ColorSwatchPicker
    items={[
      { color: '#dc2626', colorName: 'Fire truck' },
      { color: '#ea580c', colorName: 'Sunset' },
      { color: '#2563eb', colorName: 'Ocean' },
      { color: '#16a34a', colorName: 'Fern' },
    ]}
    layout="stack"
    orientation="horizontal"
    size={size}
    aria-label="Brand colors"
  />
);
