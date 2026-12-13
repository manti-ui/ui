import { getColorName } from '@manti-ui/folds';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ColorSwatch } from './ColorSwatch.js';

describe('ColorSwatch', () => {
  it('renders an image named by the generated color name', () => {
    render(<ColorSwatch color="#1d4ed8" />);

    const swatch = screen.getByRole('img');
    expect(swatch).toHaveAttribute('aria-roledescription', 'color swatch');
    expect(swatch).toHaveAccessibleName(getColorName('#1d4ed8'));
  });

  it('lets colorName replace the generated name', () => {
    render(<ColorSwatch color="#dc2626" colorName="Fire truck red" />);

    expect(screen.getByRole('img')).toHaveAccessibleName('Fire truck red');
  });

  it('puts a consumer aria-label in front of the name as context', () => {
    render(<ColorSwatch color="#1d4ed8" aria-label="Background color" />);

    expect(screen.getByRole('img')).toHaveAccessibleName(
      `Background color, ${getColorName('#1d4ed8')}`,
    );
  });

  it('names a fully transparent fill "transparent", as React Aria does', () => {
    render(<ColorSwatch color="transparent" />);

    expect(screen.getByRole('img')).toHaveAccessibleName('transparent');
  });

  it('stamps the size and paints the user color on the fill part only', () => {
    render(<ColorSwatch color="#1d4ed8" size="lg" />);

    const swatch = screen.getByRole('img');
    expect(swatch).toHaveAttribute('data-scope', 'color-swatch');
    expect(swatch).toHaveAttribute('data-part', 'root');
    expect(swatch).toHaveAttribute('data-size', 'lg');
    expect(swatch.style.backgroundColor).toBe('');

    const fill = swatch.querySelector('[data-part="fill"]');
    expect(fill).toHaveStyle({ backgroundColor: '#1d4ed8' });
  });
});
