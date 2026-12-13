import { forwardRef } from 'react';
import type { ElementType, MouseEvent, ReactElement, ReactNode } from 'react';
import type { MantiBuiltinVariant } from '@manti-ui/tokens';

import { cx, dataBool } from '../../internal/props.js';
import { warnOnce } from '../../internal/warn.js';
import type {
  PolymorphicProps,
  PolymorphicRef,
} from '../../internal/polymorphic.js';
import { Spinner } from '../Spinner/Spinner.js';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * Visual emphasis of a Button, orthogonal to its color `variant`.
 *
 * - `solid` — filled accent background (default).
 * - `soft` — tinted subtle surface with tonal text.
 * - `outline` — transparent surface with a hairline border.
 * - `ghost` — borderless text with a tonal wash on hover.
 * - `link` — inline text link with an underline on hover.
 */
export type ButtonAppearance = 'solid' | 'soft' | 'outline' | 'ghost' | 'link';

/**
 * Legacy emphasis values accepted on `Button`'s `variant` prop for backward
 * compatibility.
 *
 * @deprecated Use `appearance` (`secondary` → `appearance="soft"`,
 * `tertiary` → `appearance="ghost"`, `outline` → `appearance="outline"`,
 * `link` → `appearance="link"`). Removed in 1.0.
 */
export type DeprecatedButtonVariant =
  | 'secondary'
  | 'tertiary'
  | 'outline'
  | 'link';

/**
 * Color hue accepted by `Button`'s `variant` prop. Built-in hues (`primary`,
 * `success`, `info`, `danger`) and any custom `[data-variant='<name>']` token
 * block compose with every {@link ButtonAppearance}.
 *
 * @remarks
 * Emphasis values (`secondary`, `tertiary`, `outline`, `link`) on `variant`
 * are deprecated and will be removed in 1.0; pass `appearance` instead.
 */
export type ButtonVariant =
  | Exclude<MantiBuiltinVariant, 'secondary' | 'tertiary' | 'outline'>
  | DeprecatedButtonVariant
  | (string & {});

const DEPRECATED_BUTTON_APPEARANCE: Record<
  DeprecatedButtonVariant,
  ButtonAppearance
> = {
  secondary: 'soft',
  tertiary: 'ghost',
  outline: 'outline',
  link: 'link',
};

function isDeprecatedButtonVariant(
  value: string,
): value is DeprecatedButtonVariant {
  return Object.prototype.hasOwnProperty.call(
    DEPRECATED_BUTTON_APPEARANCE,
    value,
  );
}

interface ButtonOwnProps {
  /**
   * Color hue — built-in (`primary`, `success`, `info`, `danger`) or any custom
   * `[data-variant='<name>']` token block.
   *
   * Passing emphasis values (`secondary`, `tertiary`, `outline`, `link`) is
   * deprecated (removed in 1.0); use {@link ButtonOwnProps.appearance} instead.
   */
  variant?: ButtonVariant;
  /** Visual emphasis — `solid` (default), `soft`, `outline`, `ghost`, or `link`. */
  appearance?: ButtonAppearance;
  /** Control size. */
  size?: ButtonSize;
  /** Show a spinner and block interaction while preserving layout width. */
  loading?: boolean;
  /** Stretch to fill the available inline space. */
  fullWidth?: boolean;
  /** Render as a square, icon-only button. Provide an `aria-label`. */
  iconOnly?: boolean;
  /** Keep the label on a single line instead of wrapping when space is tight. */
  noWrap?: boolean;
  /** Content placed before the label. */
  leadingIcon?: ReactNode;
  /** Content placed after the label. */
  trailingIcon?: ReactNode;
  /** Disable activation. Non-button roots receive `aria-disabled`. */
  disabled?: boolean;
}

export type ButtonProps<TElement extends ElementType = 'button'> =
  PolymorphicProps<TElement, ButtonOwnProps>;

/**
 * The workhorse action. Separates hue (`variant`, built-in or custom) from
 * visual emphasis (`appearance`: `solid`, `soft`, `outline`, `ghost`, `link`),
 * ships four sizes (`xs` is Button-only), a smooth press, and a loading state
 * that keeps the button from collapsing.
 */
function ButtonImpl<TElement extends ElementType = 'button'>(
  {
    as,
    variant = 'primary',
    appearance,
    size = 'md',
    loading = false,
    fullWidth,
    iconOnly,
    noWrap,
    leadingIcon,
    trailingIcon,
    disabled,
    className,
    children,
    ...rest
  }: ButtonProps<TElement>,
  ref: PolymorphicRef<TElement>,
) {
  const Root = (as ?? 'button') as ElementType;
  const blocked = disabled || loading;
  const rootProps = rest as Record<string, unknown> & {
    onClick?: (event: MouseEvent<HTMLElement>) => void;
    tabIndex?: number;
    type?: 'button' | 'submit' | 'reset';
  };
  const onClick = rootProps.onClick;
  const isButton = Root === 'button';

  const legacyAppearance = isDeprecatedButtonVariant(variant)
    ? DEPRECATED_BUTTON_APPEARANCE[variant]
    : undefined;

  if (legacyAppearance !== undefined) {
    warnOnce(
      `button:variant:${variant}`,
      `[Manti UI] <Button variant="${variant}"> is deprecated and will be removed in 1.0. Use appearance="${legacyAppearance}" instead.`,
    );
  }

  const resolvedAppearance: ButtonAppearance =
    appearance ?? legacyAppearance ?? 'solid';

  return (
    <Root
      {...rootProps}
      ref={ref}
      {...(isButton
        ? {
            type: rootProps.type ?? 'button',
            disabled: blocked,
          }
        : {
            'aria-disabled': blocked || undefined,
            tabIndex: blocked ? (rootProps.tabIndex ?? -1) : rootProps.tabIndex,
            onClick: blocked
              ? (event: MouseEvent<HTMLElement>) => {
                  event.preventDefault();
                  event.stopPropagation();
                }
              : onClick,
          })}
      data-variant={variant}
      data-appearance={resolvedAppearance}
      data-size={size}
      data-loading={dataBool(loading)}
      data-full-width={dataBool(fullWidth)}
      data-icon-only={dataBool(iconOnly)}
      data-no-wrap={dataBool(noWrap)}
      aria-busy={loading || undefined}
      className={cx(className)}
      // Identity attributes are re-asserted after `rest` so a cloned trigger
      // (e.g. a Dialog/Popover trigger merging in `data-scope='dialog'`) can't
      // clobber the button's own scope and drop its styling.
      data-scope="button"
      data-part="root"
    >
      {loading && (
        <span data-scope="button" data-part="spinner">
          <Spinner size={size === 'lg' ? 'md' : 'sm'} aria-hidden />
        </span>
      )}
      <span data-scope="button" data-part="label">
        {leadingIcon != null && (
          <span data-scope="button" data-part="leading-icon" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        {children}
        {trailingIcon != null && (
          <span
            data-scope="button"
            data-part="trailing-icon"
            aria-hidden="true"
          >
            {trailingIcon}
          </span>
        )}
      </span>
    </Root>
  );
}

export const Button = forwardRef(ButtonImpl as never) as unknown as <
  TElement extends ElementType = 'button',
>(
  props: ButtonProps<TElement> & { ref?: PolymorphicRef<TElement> },
) => ReactElement | null;
