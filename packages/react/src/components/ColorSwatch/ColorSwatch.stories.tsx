import type { Story, StoryDefault } from '@ladle/react';

import { ColorSwatch } from './ColorSwatch.js';
import type { ColorSwatchProps } from './ColorSwatch.js';

export default {
  title: 'Components/ColorSwatch',
  args: {
    color: '#1d4ed8',
    size: 'md',
  },
  argTypes: {
    size: {
      control: { type: 'inline-radio' },
      options: ['sm', 'md', 'lg'],
    },
  },
  meta: { layout: 'centered' },
} satisfies StoryDefault<ColorSwatchProps>;

const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--manti-space-3)',
} as const;

export const Playground: Story<ColorSwatchProps> = (args) => (
  <ColorSwatch {...args} />
);

export const Sizes: Story<ColorSwatchProps> = ({ color }) => (
  <div style={row}>
    <ColorSwatch color={color} size="sm" />
    <ColorSwatch color={color} size="md" />
    <ColorSwatch color={color} size="lg" />
  </div>
);

/** White and near-white fills: the 3:1 edge keeps each one a visible shape. */
export const PaleFill: Story<ColorSwatchProps> = ({ size }) => (
  <div style={row}>
    <ColorSwatch color="#ffffff" size={size} />
    <ColorSwatch color="#fdf6e3" size={size} />
    <ColorSwatch color="#000000" size={size} />
  </div>
);

/** A fully transparent fill is named "transparent"; a partly transparent one
 * says how transparent it is. */
export const TransparentFill: Story<ColorSwatchProps> = ({ size }) => (
  <div style={row}>
    <ColorSwatch color="transparent" size={size} />
    <ColorSwatch color="rgba(220, 38, 38, 0.4)" size={size} />
  </div>
);

export const ColorNameOverride: Story<ColorSwatchProps> = (args) => (
  <ColorSwatch {...args} />
);
ColorNameOverride.args = { color: '#dc2626', colorName: 'Fire truck red' };

/** `aria-label` adds context in front of the name:
 * "Background color, dark vibrant blue". */
export const ContextLabel: Story<ColorSwatchProps> = (args) => (
  <ColorSwatch {...args} />
);
ContextLabel.args = { 'aria-label': 'Background color' };
