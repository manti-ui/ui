import { getColorName, parseColorValue } from '@manti-ui/folds';

/** The spoken name of a color: React Aria's rule, with a fully transparent
 * fill named "transparent" rather than the hue its channels happen to hold. */
export function describeColor(color: string): string {
  try {
    if (parseColorValue(color).alpha === 0) return 'transparent';
    return getColorName(color);
  } catch {
    return color;
  }
}
