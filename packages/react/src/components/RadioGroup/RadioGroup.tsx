import { useId } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { radioGroup } from '@manti-ui/folds';
import type { MantiVariant } from '@manti-ui/tokens';
import { normalizeProps, useMachine } from '@zag-js/react';

import { cx } from '../../internal/props.js';

export type RadioGroupLayout = 'list' | 'card';

export interface RadioGroupItem {
  value: string;
  label: ReactNode;
  /** Optional supporting copy rendered beneath the label and linked via `aria-describedby`. */
  description?: ReactNode;
  /** Optional decorative icon rendered beside the item text (`aria-hidden`). */
  icon?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  /** The options. */
  items: RadioGroupItem[];
  /** Optional group label. */
  label?: ReactNode;
  /** Active variant when an option is selected. */
  variant?: MantiVariant;
  /**
   * Visual presentation of items. `'card'` renders each option as a selectable
   * tile; column count is controlled via `--manti-radio-group-columns`.
   * @default 'list'
   */
  layout?: RadioGroupLayout;
  /** Controlled selected value. */
  value?: string;
  /** Initial selected value for uncontrolled usage. */
  defaultValue?: string;
  /** Called whenever the selected value changes. */
  onValueChange?: (value: string) => void;
  /** Layout direction. */
  orientation?: 'horizontal' | 'vertical';
  /** Form field name. */
  name?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

const hasRenderable = (node: ReactNode): boolean =>
  node !== null &&
  node !== undefined &&
  typeof node !== 'boolean' &&
  node !== '';

/** A set of mutually exclusive options, backed by the Zag.js radio-group machine. */
export function RadioGroup({
  items,
  label,
  variant = 'primary',
  layout = 'list',
  value,
  defaultValue,
  onValueChange,
  orientation,
  name,
  disabled,
  id,
  className,
  style,
}: RadioGroupProps) {
  const autoId = useId();
  const resolvedId = id ?? autoId;
  const service = useMachine(radioGroup.machine, {
    id: resolvedId,
    // Encode item values into element IDs so whitespace in an item's `value`
    // never splits `aria-labelledby` / `aria-describedby` IDREF lists.
    ids: {
      item: (itemValue) =>
        `radio-group:${resolvedId}:radio:${encodeURIComponent(itemValue)}`,
      itemHiddenInput: (itemValue) =>
        `radio-group:${resolvedId}:radio:input:${encodeURIComponent(itemValue)}`,
      itemControl: (itemValue) =>
        `radio-group:${resolvedId}:radio:control:${encodeURIComponent(itemValue)}`,
      itemLabel: (itemValue) =>
        `radio-group:${resolvedId}:radio:label:${encodeURIComponent(itemValue)}`,
    },
    value,
    defaultValue,
    orientation,
    name,
    disabled,
    onValueChange: onValueChange
      ? (details) => onValueChange(details.value ?? '')
      : undefined,
  });
  const api = radioGroup.connect(service, normalizeProps);
  const rootProps = api.getRootProps();

  // Card mode uses `layout?: 'list' | 'card'` (rendered as `data-layout`) per
  // the 2026-12-05 founder ruling:
  // https://github.com/manti-ui/ui/issues/119#issuecomment-7441968452
  return (
    <div
      {...rootProps}
      data-variant={variant}
      data-layout={layout}
      className={cx(className)}
      style={style ? { ...rootProps.style, ...style } : rootProps.style}
    >
      {label != null && <span {...api.getLabelProps()}>{label}</span>}
      {items.map((item) => {
        const itemProps = { value: item.value, disabled: item.disabled };
        const hasIcon = hasRenderable(item.icon);
        const hasDescription = hasRenderable(item.description);
        const descriptionId = hasDescription
          ? `radio-group:${resolvedId}:radio:description:${encodeURIComponent(item.value)}`
          : undefined;
        const itemState =
          hasIcon || hasDescription ? api.getItemState(itemProps) : undefined;
        const partStateAttrs = itemState
          ? {
              'data-state': itemState.checked ? 'checked' : 'unchecked',
              'data-disabled': itemState.disabled ? '' : undefined,
            }
          : undefined;

        return (
          <label key={item.value} {...api.getItemProps(itemProps)}>
            <input
              {...api.getItemHiddenInputProps(itemProps)}
              data-part="hidden-input"
              aria-describedby={descriptionId}
            />
            <span {...api.getItemControlProps(itemProps)} />
            {hasIcon && (
              <span
                data-scope="radio-group"
                data-part="item-icon"
                aria-hidden="true"
                {...partStateAttrs}
              >
                {item.icon}
              </span>
            )}
            <span {...api.getItemTextProps(itemProps)}>{item.label}</span>
            {hasDescription && (
              <span
                id={descriptionId}
                data-scope="radio-group"
                data-part="item-description"
                {...partStateAttrs}
              >
                {item.description}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}
