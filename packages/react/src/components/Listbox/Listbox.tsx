import { useId, useMemo } from 'react';
import type { ReactNode } from 'react';
import { listbox } from '@manti-ui/folds';
import type { MantiVariant } from '@manti-ui/tokens';
import { normalizeProps, useMachine } from '@zag-js/react';

import { cx } from '../../internal/props.js';

interface ListboxItemBase {
  value: string;
  disabled?: boolean;
}

/**
 * An option in {@link Listbox}. `label` accepts any `ReactNode` (such as an
 * avatar alongside a name and handle); supply a plain-text `textValue` whenever
 * `label` is not a string (ruling:
 * https://github.com/manti-ui/ui/issues/117#issuecomment-7441964315).
 */
export type ListboxItem<TExtra extends object = object> =
  | (ListboxItemBase &
      TExtra & {
        /** Visible option content. Plain strings also supply the text value unless `textValue` overrides them. */
        label: string;
        /** Plain-text value for typeahead and accessible name. Optional when `label` is a string. */
        textValue?: string;
      })
  | (ListboxItemBase &
      TExtra & {
        /** Visible option content (for example, an avatar and secondary text). Requires `textValue`. */
        label: ReactNode;
        /** Plain-text value for typeahead and accessible name. Required whenever `label` is not a string. */
        textValue: string;
      });

export interface ListboxProps<TItem extends ListboxItem = ListboxItem> {
  /** The options. */
  items: TItem[];
  /** Optional label above the list. */
  label?: ReactNode;
  /** Selected-item variant. */
  variant?: MantiVariant;
  /** Row rhythm, shared with every other sized control. */
  size?: 'sm' | 'md' | 'lg';
  /** Single or multiple selection. */
  selectionMode?: 'single' | 'multiple';
  /** Controlled selected values. */
  value?: string[];
  /** Initial selected values for uncontrolled usage. */
  defaultValue?: string[];
  /** Called whenever the selection changes. */
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
}

const check = (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M3.5 8.5l3 3 6-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const getItemText = (item: ListboxItem): string =>
  item.textValue ?? (typeof item.label === 'string' ? item.label : '');

/** A selectable list backed by the Zag.js listbox machine. */
export function Listbox<TItem extends ListboxItem = ListboxItem>({
  items,
  label,
  variant = 'primary',
  size = 'md',
  selectionMode = 'single',
  value,
  defaultValue,
  onValueChange,
  disabled,
  id,
  className,
}: ListboxProps<TItem>) {
  const autoId = useId();
  const collection = useMemo(
    () =>
      listbox.collection<TItem>({
        items,
        itemToString: getItemText,
        itemToValue: (item) => item.value,
        isItemDisabled: (item) => Boolean(item.disabled),
      }),
    [items],
  );
  const service = useMachine(listbox.machine, {
    id: id ?? autoId,
    collection,
    selectionMode,
    value,
    defaultValue,
    disabled,
    onValueChange: onValueChange
      ? (details) => onValueChange(details.value)
      : undefined,
  });
  const api = listbox.connect(service, normalizeProps);

  return (
    <div
      {...api.getRootProps()}
      data-variant={variant}
      data-size={size}
      className={cx(className)}
    >
      {label != null && <label {...api.getLabelProps()}>{label}</label>}
      <ul {...api.getContentProps()}>
        {items.map((item) => (
          <li
            key={item.value}
            {...api.getItemProps({ item })}
            aria-label={item.textValue}
          >
            <div {...api.getItemTextProps({ item })}>{item.label}</div>
            <span {...api.getItemIndicatorProps({ item })}>{check}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
