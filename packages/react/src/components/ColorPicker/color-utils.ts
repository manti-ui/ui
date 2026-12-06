/**
 * Compatibility re-exports for the React adapter. Color parsing and color
 * space math live in the framework-agnostic folds package so native palette
 * interaction does not cross through a React-side conversion layer.
 */
import { getColorName } from '@manti-ui/folds';
import type { OklchColor } from '@manti-ui/folds';

export {
  COLOR_PICKER_FORMATS,
  formatHexColor,
  formatOklchColor,
  parseOklchColor,
} from '@manti-ui/folds';
export type { ColorPickerFormat, RgbColor } from '@manti-ui/folds';

/**
 * The name announced for the current color: the caller's `colorName` when it
 * names `formatted`, otherwise the generated English name of `color`.
 */
export const resolveColorName = (
  formatted: string,
  color: string | OklchColor,
  colorName?: (color: string) => string | undefined,
): string => colorName?.(formatted) ?? getColorName(color);

/** The trigger's accessible name: the color name first, then the value. */
export const triggerLabel = (name: string, formatted: string) =>
  `Select color. Current color: ${name}, ${formatted}`;

/** A slider's channel value text with the color name appended. */
export const withColorName = (valueText: string | undefined, name: string) =>
  valueText ? `${valueText}, ${name}` : name;
