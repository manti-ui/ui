import type { CSSProperties } from 'react';
import type { Story, StoryDefault } from '@ladle/react';

import { Badge } from './Badge.js';
import type { BadgeProps } from './Badge.js';
import { Text } from '../Text/Text.js';

const variants = [
  'primary',
  'secondary',
  'success',
  'info',
  'danger',
  'outline',
] as const;

const appearances = ['solid', 'soft', 'outline'] as const;

const hueMatrix = ['primary', 'success', 'info', 'danger', 'ember'] as const;

/**
 * Custom variant defined strictly as a `[data-variant='ember']` token block
 * backed by Manti's Radix orange scale — zero component-specific CSS and zero
 * raw color literals.
 */
const customEmberVariantCss = `
[data-variant='ember'] {
  --variant-solid: var(--manti-orange-9);
  --variant-solid-hover: var(--manti-orange-10);
  --variant-solid-active: color-mix(
    in oklab,
    var(--manti-orange-10) 88%,
    var(--manti-text)
  );
  --variant-on-solid: var(--manti-text-on-accent);
  --variant-soft-bg: var(--manti-orange-3);
  --variant-soft-bg-hover: var(--manti-orange-4);
  --variant-soft-bg-active: var(--manti-orange-5);
  --variant-soft-text: var(--manti-orange-11);
  --variant-border: var(--manti-orange-7);
  --variant-text: var(--manti-orange-11);
  --variant-ring: var(--manti-orange-8);
}
`;

const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--manti-space-2)',
  alignItems: 'center',
};

const stack: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--manti-space-4)',
};

export default {
  title: 'Components/Badge',
  args: {
    children: 'Fresh',
    variant: 'primary',
    appearance: 'solid',
    size: 'sm',
    dot: false,
  },
  argTypes: {
    variant: { control: { type: 'select' }, options: variants },
    appearance: { control: { type: 'select' }, options: appearances },
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md'] },
  },
  meta: { layout: 'centered' },
} satisfies StoryDefault<BadgeProps>;

export const Playground: Story<BadgeProps> = (args) => <Badge {...args} />;

export const Variants: Story<BadgeProps> = (args) => (
  <div style={row}>
    {variants.map((variant) => (
      <Badge {...args} key={variant} variant={variant} appearance={undefined}>
        {variant}
      </Badge>
    ))}
  </div>
);

/**
 * Hue (`variant`) × emphasis (`appearance`) matrix across built-in hues and a
 * custom `[data-variant='ember']` token block (no component-specific CSS).
 */
export const Appearances: Story<BadgeProps> = (args) => (
  <div style={stack}>
    <style>{customEmberVariantCss}</style>

    {hueMatrix.map((hue) => (
      <div key={hue} style={stack}>
        <Text size="xs" emphasis="muted">
          {hue === 'ember' ? 'ember (custom [data-variant])' : hue}
        </Text>
        <div style={row}>
          {appearances.map((appearance) => (
            <Badge
              {...args}
              key={`${hue}-${appearance}`}
              variant={hue}
              appearance={appearance}
            >
              {appearance}
            </Badge>
          ))}
        </div>
      </div>
    ))}
  </div>
);
Appearances.meta = { layout: 'padded' };

export const WithDot: Story<BadgeProps> = (args) => (
  <div style={row}>
    <Badge {...args} variant="primary" appearance="solid" dot>
      Ready
    </Badge>
    <Badge {...args} variant="primary" appearance="soft" dot>
      Proofing
    </Badge>
    <Badge {...args} variant="outline" appearance={undefined} dot>
      Resting
    </Badge>
    <Badge {...args} variant="danger" appearance="outline" dot>
      Burnt
    </Badge>
  </div>
);
