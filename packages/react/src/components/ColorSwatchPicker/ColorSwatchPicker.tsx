import { useId, useMemo } from 'react';
import type { ReactNode } from 'react';
import { listbox } from '@manti-ui/folds';
import { normalizeProps, useMachine } from '@zag-js/react';

import { describeColor } from '../../internal/colorName.js';
import { cx } from '../../internal/props.js';
import { ColorSwatch } from '../ColorSwatch/ColorSwatch.js';

export interface ColorSwatchPickerItem {
  /** The swatch color, any CSS color string. It is also the option's value. */
  color: string;
  /** A human name that replaces the generated color name ("Fire truck red"). */
  colorName?: string;
}

export type ColorSwatchPickerLayout = 'grid' | 'stack';

export type ColorSwatchPickerOrientation = 'horizontal' | 'vertical';

export type ColorSwatchPickerSize = 'sm' | 'md' | 'lg';

export interface ColorSwatchPickerProps {
  /** The swatches, in reading order. */
  items: ColorSwatchPickerItem[];
  /** Controlled selected color; `null` selects nothing. */
  value?: string | null;
  /** Initial selected color for uncontrolled usage. Omitted, nothing is selected. */
  defaultValue?: string | null;
  /** Called with the newly selected color. */
  onValueChange?: (value: string) => void;
  /** `grid` wraps the swatches into `columns`; `stack` keeps them in one line. */
  layout?: ColorSwatchPickerLayout;
  /** Swatches per row in the `grid` layout. Defaults to all of them, up to 8. */
  columns?: number;
  /** Direction of the `stack` layout. A grid always reads row by row. */
  orientation?: ColorSwatchPickerOrientation;
  /** Swatch size, from the shared `sm | md | lg` rhythm. */
  size?: ColorSwatchPickerSize;
  disabled?: boolean;
  /** A visible label above the swatches; it names the listbox. */
  label?: ReactNode;
  /** The accessible name when there is no visible `label`. */
  'aria-label'?: string;
  id?: string;
  className?: string;
}

const DEFAULT_NAME = 'Color swatches';
const DEFAULT_MAX_COLUMNS = 8;

interface PickerOption {
  color: string;
  name: string;
}

/** A single-select set of color swatches: a listbox whose options are named by
 * their colors. Arrow keys move, Space or Enter selects. */
export function ColorSwatchPicker({
  items,
  value,
  defaultValue,
  onValueChange,
  layout = 'grid',
  columns,
  orientation = 'vertical',
  size = 'md',
  disabled,
  label,
  'aria-label': ariaLabel,
  id,
  className,
}: ColorSwatchPickerProps) {
  const autoId = useId();
  const options = useMemo<PickerOption[]>(
    () =>
      items.map((item) => ({
        color: item.color,
        name: item.colorName ?? describeColor(item.color),
      })),
    [items],
  );
  const columnCount = Math.max(
    1,
    columns ?? Math.min(options.length, DEFAULT_MAX_COLUMNS),
  );
  const collection = useMemo(() => {
    const config = {
      items: options,
      itemToValue: (option: PickerOption) => option.color,
      itemToString: (option: PickerOption) => option.name,
    };
    return layout === 'grid'
      ? listbox.gridCollection({ ...config, columnCount })
      : listbox.collection(config);
  }, [options, layout, columnCount]);
  // A grid is laid out row by row, so its primary axis is horizontal.
  const resolvedOrientation = layout === 'grid' ? 'horizontal' : orientation;

  const service = useMachine(listbox.machine, {
    id: id ?? autoId,
    collection,
    orientation: resolvedOrientation,
    selectionMode: 'single',
    selectOnHighlight: false,
    typeahead: true,
    value: value === undefined ? undefined : value === null ? [] : [value],
    defaultValue: defaultValue == null ? [] : [defaultValue],
    disabled,
    onValueChange: onValueChange
      ? (details) => {
          const next = details.value[0];
          if (next !== undefined) onValueChange(next);
        }
      : undefined,
  });
  const api = listbox.connect(service, normalizeProps);
  const hasLabel = label != null;

  return (
    <div
      {...api.getRootProps()}
      data-scope="color-swatch-picker"
      data-layout={layout}
      data-size={size}
      className={cx(className)}
    >
      {hasLabel && (
        <label {...api.getLabelProps()} data-scope="color-swatch-picker">
          {label}
        </label>
      )}
      <div
        {...api.getContentProps()}
        data-scope="color-swatch-picker"
        // Zag emits `data-orientation` only; the ARIA attribute is ours.
        aria-orientation={resolvedOrientation}
        aria-labelledby={hasLabel ? api.getLabelProps().id : undefined}
        aria-label={hasLabel ? undefined : (ariaLabel ?? DEFAULT_NAME)}
      >
        {options.map((option) => (
          <div
            key={option.color}
            {...api.getItemProps({ item: option })}
            data-scope="color-swatch-picker"
            aria-label={option.name}
          >
            <ColorSwatch
              color={option.color}
              colorName={option.name}
              size={size}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
