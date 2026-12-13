import type { ComponentMeta } from '../component-meta-types';

export const meta: ComponentMeta = {
  scope: 'color-swatch',
  props: [
    {
      name: 'color',
      type: 'string',
      description:
        'The color to display: any CSS color string (hex, rgb/rgba, hsl/hsla, oklch, named color, transparent, or CSS custom property).',
    },
    {
      name: 'colorName',
      type: 'string',
      description:
        'Human name that replaces the generated English color name (for example "Fire truck red"). Pass this when color is a CSS custom property or brand token.',
    },
    {
      name: 'aria-label',
      type: 'string',
      description:
        'Optional context spoken before the color name (for example "Background color" announces as "Background color, dark vibrant blue").',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description:
        'Swatch size, from the shared sm | md | lg channel (--manti-size-cell).',
    },
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS class merged onto the root element.',
    },
    {
      name: 'style',
      type: 'CSSProperties',
      description:
        'Inline styles applied to the root element. Other standard <div> attributes (except color, role, and children) are also forwarded.',
    },
  ],
  anatomy: [
    {
      part: 'root',
      description:
        'The swatch frame (role="img", aria-roledescription="color swatch") carrying data-size and the --manti-border-contrast edge.',
    },
    {
      part: 'fill',
      description:
        'The inner color fill (backgroundColor set inline) with forced-color-adjust: none so the real color stays visible in high-contrast mode.',
    },
  ],
};
