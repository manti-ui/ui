import { forwardRef } from 'react';
import type { ElementType, ReactElement } from 'react';
import type { MantiBuiltinVariant } from '@manti-ui/tokens';

import { cx } from '../../internal/props.js';
import { warnOnce } from '../../internal/warn.js';
import type {
  PolymorphicProps,
  PolymorphicRef,
} from '../../internal/polymorphic.js';

/**
 * Visual emphasis of a Badge, orthogonal to its color `variant`.
 *
 * - `solid` — filled accent background (default when a hue `variant` is set).
 * - `soft` — tinted subtle surface with tonal text (default when `variant` is omitted).
 * - `outline` — transparent surface with a hairline border.
 */
export type BadgeAppearance = 'solid' | 'soft' | 'outline';

/**
 * Legacy emphasis values accepted on `Badge`'s `variant` prop for backward
 * compatibility.
 *
 * @deprecated Use `appearance` (`secondary` → `appearance="soft"`,
 * `outline` → `appearance="outline"`). Removed in 1.0.
 */
export type DeprecatedBadgeVariant = 'secondary' | 'outline';

/**
 * Color hue accepted by `Badge`'s `variant` prop. Built-in hues (`primary`,
 * `success`, `info`, `danger`) and any custom `[data-variant='<name>']` token
 * block compose with every {@link BadgeAppearance}.
 *
 * @remarks
 * Emphasis values (`secondary`, `outline`) on `variant` are deprecated and will
 * be removed in 1.0; pass `appearance` instead.
 */
export type BadgeVariant =
  | Exclude<MantiBuiltinVariant, 'secondary' | 'tertiary' | 'outline'>
  | DeprecatedBadgeVariant
  | (string & {});

const DEPRECATED_BADGE_APPEARANCE: Record<
  DeprecatedBadgeVariant,
  BadgeAppearance
> = {
  secondary: 'soft',
  outline: 'outline',
};

function isDeprecatedBadgeVariant(
  value: string,
): value is DeprecatedBadgeVariant {
  return Object.prototype.hasOwnProperty.call(
    DEPRECATED_BADGE_APPEARANCE,
    value,
  );
}

interface BadgeOwnProps {
  /**
   * Color hue — built-in (`primary`, `success`, `info`, `danger`) or any custom
   * `[data-variant='<name>']` token block.
   *
   * Passing emphasis values (`secondary`, `outline`) is deprecated (removed in
   * 1.0); use {@link BadgeOwnProps.appearance} instead.
   */
  variant?: BadgeVariant;
  /** Visual emphasis — `solid` (default when `variant` is set), `soft`, or `outline`. */
  appearance?: BadgeAppearance;
  /** Chip size. */
  size?: 'sm' | 'md';
  /** Show a leading status dot. */
  dot?: boolean;
}

export type BadgeProps<TElement extends ElementType = 'span'> =
  PolymorphicProps<TElement, BadgeOwnProps>;

/**
 * A compact status or label chip. Separates hue (`variant`, built-in or custom)
 * from visual emphasis (`appearance`: `solid`, `soft`, `outline`).
 */
function BadgeImpl<TElement extends ElementType = 'span'>(
  {
    as,
    variant,
    appearance,
    size = 'sm',
    dot = false,
    className,
    children,
    ...rest
  }: BadgeProps<TElement>,
  ref: PolymorphicRef<TElement>,
) {
  const Root = as ?? 'span';
  const legacyAppearance =
    variant !== undefined && isDeprecatedBadgeVariant(variant)
      ? DEPRECATED_BADGE_APPEARANCE[variant]
      : undefined;

  if (legacyAppearance !== undefined) {
    warnOnce(
      `badge:variant:${variant}`,
      `[Manti UI] <Badge variant="${variant}"> is deprecated and will be removed in 1.0. Use appearance="${legacyAppearance}" instead.`,
    );
  }

  const resolvedVariant = variant ?? 'secondary';
  const resolvedAppearance: BadgeAppearance =
    appearance ??
    legacyAppearance ??
    (variant === undefined ? 'soft' : 'solid');

  return (
    <Root
      {...rest}
      ref={ref}
      data-scope="badge"
      data-part="root"
      data-variant={resolvedVariant}
      data-appearance={resolvedAppearance}
      data-size={size}
      className={cx(className)}
    >
      {dot && <span data-scope="badge" data-part="dot" aria-hidden />}
      {children}
    </Root>
  );
}

export const Badge = forwardRef(BadgeImpl as never) as unknown as <
  TElement extends ElementType = 'span',
>(
  props: BadgeProps<TElement> & { ref?: PolymorphicRef<TElement> },
) => ReactElement | null;
