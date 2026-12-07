import { forwardRef, useMemo } from 'react';
import type { HTMLAttributes } from 'react';

import { describeColor } from '../../internal/colorName.js';
import { cx } from '../../internal/props.js';

export type ColorSwatchSize = 'sm' | 'md' | 'lg';

export interface ColorSwatchProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'color' | 'role' | 'children'
> {
  /** The color to show: any CSS color string the color parser reads. */
  color: string;
  /** A human name that replaces the generated color name ("Fire truck red"). */
  colorName?: string;
  /** Context spoken before the color name ("Background color"). */
  'aria-label'?: string;
  /** Size, from the shared `sm | md | lg` rhythm. */
  size?: ColorSwatchSize;
}

/** A named color swatch: an image of one color, announced by its name. */
export const ColorSwatch = forwardRef<HTMLDivElement, ColorSwatchProps>(
  function ColorSwatch(
    {
      color,
      colorName,
      'aria-label': context,
      size = 'md',
      className,
      ...rest
    },
    ref,
  ) {
    const generatedName = useMemo(() => describeColor(color), [color]);
    const name = colorName ?? generatedName;

    return (
      <div
        {...rest}
        ref={ref}
        role="img"
        aria-roledescription="color swatch"
        aria-label={context ? `${context}, ${name}` : name}
        data-scope="color-swatch"
        data-part="root"
        data-size={size}
        className={cx(className)}
      >
        <span
          data-scope="color-swatch"
          data-part="fill"
          style={{ backgroundColor: color }}
        />
      </div>
    );
  },
);
