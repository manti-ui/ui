import type { CSSProperties } from 'react';
import type { Story, StoryDefault } from '@ladle/react';

import { Button } from './Button.js';
import type { ButtonProps } from './Button.js';
import { Text } from '../Text/Text.js';

const variants = [
  'primary',
  'secondary',
  'tertiary',
  'danger',
  'outline',
  'link',
] as const;

const allVariants = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'info',
  'danger',
  'outline',
  'link',
] as const;

const boxVariants = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'info',
  'danger',
  'outline',
] as const;

const appearances = ['solid', 'soft', 'outline', 'ghost', 'link'] as const;

const hueMatrix = ['primary', 'success', 'info', 'danger', 'ember'] as const;

const disabledHues = ['primary', 'danger', 'ember'] as const;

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

const sizes = ['xs', 'sm', 'md', 'lg'] as const;

const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--manti-space-3)',
  alignItems: 'center',
};

const stack: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--manti-space-4)',
  maxWidth: '100%',
};

const channelIconStyle: CSSProperties = {
  width: 'var(--manti-size-icon)',
  height: 'var(--manti-size-icon)',
};

const chevronUpIcon = (
  <svg
    style={channelIconStyle}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 10l4-4 4 4" />
  </svg>
);

const chevronDownIcon = (
  <svg
    style={channelIconStyle}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 6l4 4 4-4" />
  </svg>
);

const scaledPlusIcon = (
  <svg
    style={channelIconStyle}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M8 3v10M3 8h10" />
  </svg>
);

export default {
  title: 'Components/Button',
  args: {
    children: 'Knead dough',
    variant: 'primary',
    appearance: 'solid',
    size: 'md',
    loading: false,
    fullWidth: false,
    noWrap: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: { type: 'select' }, options: allVariants },
    appearance: { control: { type: 'select' }, options: appearances },
    size: { control: { type: 'inline-radio' }, options: sizes },
  },
  meta: { layout: 'centered' },
} satisfies StoryDefault<ButtonProps>;

export const Playground: Story<ButtonProps> = (args) => <Button {...args} />;

export const Variants: Story<ButtonProps> = (args) => (
  <div style={row}>
    {variants.map((variant) => (
      <Button {...args} key={variant} variant={variant} appearance={undefined}>
        {variant}
      </Button>
    ))}
  </div>
);

/**
 * Hue (`variant`) × emphasis (`appearance`) matrix across built-in hues and a
 * custom `[data-variant='ember']` token block (no component-specific CSS),
 * including disabled states for primary, danger, and the custom hue.
 */
export const Appearances: Story<ButtonProps> = (args) => (
  <div style={stack}>
    <style>{customEmberVariantCss}</style>

    {hueMatrix.map((hue) => (
      <div key={hue} style={stack}>
        <Text size="xs" emphasis="muted">
          {hue === 'ember' ? 'ember (custom [data-variant])' : hue}
        </Text>
        <div style={row}>
          {appearances.map((appearance) => (
            <Button
              {...args}
              key={`${hue}-${appearance}`}
              variant={hue}
              appearance={appearance}
              disabled={false}
            >
              {appearance}
            </Button>
          ))}
        </div>
      </div>
    ))}

    {disabledHues.map((hue) => (
      <div key={`disabled-${hue}`} style={stack}>
        <Text size="xs" emphasis="muted">
          {hue === 'ember' ? 'ember (custom) — disabled' : `${hue} — disabled`}
        </Text>
        <div style={row}>
          {appearances.map((appearance) => (
            <Button
              {...args}
              key={`disabled-${hue}-${appearance}`}
              variant={hue}
              appearance={appearance}
              disabled
            >
              {appearance}
            </Button>
          ))}
        </div>
      </div>
    ))}
  </div>
);
Appearances.meta = { layout: 'padded' };

export const Sizes: Story<ButtonProps> = (args) => (
  <div style={stack}>
    <div style={row}>
      <Button {...args} size="xs">
        Extra small
      </Button>
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </div>
    <div style={row}>
      {sizes.map((size) => (
        <Button
          {...args}
          key={size}
          size={size}
          iconOnly
          aria-label={`Add (${size})`}
        >
          {scaledPlusIcon}
        </Button>
      ))}
    </div>
  </div>
);

export const ExtraSmall: Story<ButtonProps> = (args) => (
  <div style={stack}>
    <div style={stack}>
      <Text size="xs" emphasis="muted">
        All variants at xs
      </Text>
      <div style={row}>
        {allVariants.map((variant) => (
          <Button
            {...args}
            key={variant}
            size="xs"
            variant={variant}
            appearance={undefined}
          >
            {variant}
          </Button>
        ))}
      </div>
    </div>

    <div style={stack}>
      <Text size="xs" emphasis="muted">
        Icon-only at xs across variants
      </Text>
      <div style={row}>
        {boxVariants.map((variant) => (
          <Button
            {...args}
            key={variant}
            size="xs"
            variant={variant}
            appearance={undefined}
            iconOnly
            aria-label={`${variant} xs icon action`}
          >
            {scaledPlusIcon}
          </Button>
        ))}
      </div>
    </div>

    <div style={stack}>
      <Text size="xs" emphasis="muted">
        Icon-only across xs, sm, md and lg (SVG and glyph)
      </Text>
      <div style={row}>
        {sizes.map((size) => (
          <Button
            {...args}
            key={`svg-${size}`}
            size={size}
            iconOnly
            aria-label={`Add (${size})`}
          >
            {scaledPlusIcon}
          </Button>
        ))}
        {sizes.map((size) => (
          <Button
            {...args}
            key={`glyph-${size}`}
            size={size}
            variant="secondary"
            appearance={undefined}
            iconOnly
            aria-label={`More options (${size})`}
          >
            <span aria-hidden="true">⋯</span>
          </Button>
        ))}
      </div>
    </div>

    <div style={stack}>
      <Text size="xs" emphasis="muted">
        Compact vote stepper (xs iconOnly)
      </Text>
      <div style={row}>
        <Button
          {...args}
          size="xs"
          variant="outline"
          appearance={undefined}
          iconOnly
          aria-label="Upvote"
        >
          {chevronUpIcon}
        </Button>
        <Text size="xs/semibold">42</Text>
        <Button
          {...args}
          size="xs"
          variant="outline"
          appearance={undefined}
          iconOnly
          aria-label="Downvote"
        >
          {chevronDownIcon}
        </Button>
      </div>
    </div>
  </div>
);
ExtraSmall.meta = { layout: 'padded' };

export const WithIcons: Story<ButtonProps> = (args) => (
  <div style={row}>
    <Button {...args} leadingIcon={<span aria-hidden>＋</span>}>
      Add filling
    </Button>
    <Button
      {...args}
      variant="secondary"
      appearance={undefined}
      trailingIcon={<span aria-hidden>→</span>}
    >
      Continue
    </Button>
    <Button {...args} iconOnly aria-label="More options">
      <span aria-hidden>⋯</span>
    </Button>
  </div>
);

export const Loading: Story<ButtonProps> = (args) => <Button {...args} />;
Loading.args = { loading: true };

export const PolymorphicLink: Story<ButtonProps<'a'>> = (args) => (
  <Button {...args} as="a" href="#button-link-target">
    Navigate as an anchor
  </Button>
);

export const Disabled: Story<ButtonProps> = (args) => (
  <div style={row}>
    {variants.map((variant) => (
      <Button {...args} key={variant} variant={variant} appearance={undefined}>
        {variant}
      </Button>
    ))}
  </div>
);
Disabled.args = { disabled: true };

const narrowBox: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: 'var(--manti-space-3)',
  width: 'min(10.5rem, 100%)',
  maxWidth: '100%',
  padding: 'var(--manti-space-3)',
  border: '1px dashed var(--manti-border-strong)',
  borderRadius: 'var(--manti-radius-md)',
};

const plusIcon = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M7 2.5v9M2.5 7h9" />
  </svg>
);

/**
 * Long labels wrap onto centred lines by default so buttons reflow at 320px
 * and 200% text size. Single long words break via `overflow-wrap: anywhere`,
 * `loading` preserves the wrapped box dimensions, `link` stays inline with
 * surrounding text, `iconOnly` stays square on one line, and `noWrap` keeps
 * a label on one line where a compact toolbar requires it.
 */
export const Wrapping: Story<ButtonProps> = (args) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--manti-space-4)',
      width: 'min(20rem, 100%)',
      maxWidth: '100%',
    }}
  >
    <div style={narrowBox}>
      <Text size="xs" emphasis="muted">
        Default wrapping (narrow container)
      </Text>
      <Button {...args}>Mark Ada paid me</Button>
      <Button {...args} variant="secondary" appearance={undefined}>
        Back to this month and review pending payouts
      </Button>
      <Button
        {...args}
        variant="outline"
        appearance={undefined}
        leadingIcon={plusIcon}
      >
        Add member to this batch
      </Button>
      <Button {...args} variant="secondary" appearance={undefined}>
        Supercalifragilisticexpialidocious
      </Button>
      <Button {...args} loading>
        Mark Ada paid me
      </Button>
    </div>

    <div style={narrowBox}>
      <Text size="xs" emphasis="muted">
        Inline link variant
      </Text>
      <Text size="sm">
        Review{' '}
        <Button as="a" variant="link" href="#button-wrap-link">
          the monthly payout schedule
        </Button>{' '}
        before confirming.
      </Text>
    </div>

    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 'var(--manti-space-2)',
        maxWidth: '100%',
      }}
    >
      <Text size="xs" emphasis="muted">
        Single-line escape hatch (noWrap) and iconOnly
      </Text>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--manti-space-2)',
          maxWidth: '100%',
          overflowX: 'auto',
          padding: 'var(--manti-space-3)',
          border: '1px dashed var(--manti-border-strong)',
          borderRadius: 'var(--manti-radius-md)',
        }}
      >
        <Button {...args} noWrap>
          Back to this month
        </Button>
        <Button
          {...args}
          variant="secondary"
          appearance={undefined}
          iconOnly
          aria-label="More options"
        >
          <span aria-hidden>⋯</span>
        </Button>
      </div>
    </div>
  </div>
);
Wrapping.meta = { layout: 'padded' };
