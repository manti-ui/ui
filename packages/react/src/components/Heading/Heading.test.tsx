import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { TextScale, TextWeight } from '../Text/Text.js';
import { Heading } from './Heading.js';

describe('Heading', () => {
  it('keeps the semantic level independent from its visual size', () => {
    render(
      <Heading level={4} size="2xl/regular" variant="primary">
        Section
      </Heading>,
    );

    const heading = screen.getByRole('heading', { level: 4 });
    expect(heading).toHaveAttribute('data-level', '4');
    expect(heading).toHaveAttribute('data-size', '2xl');
    expect(heading).toHaveAttribute('data-weight', 'regular');
    expect(heading).toHaveAttribute('data-variant', 'primary');
  });

  it.each<[TextScale, TextWeight]>([
    ['6xl', 'regular'],
    ['7xl', 'bold'],
    ['8xl', 'semibold'],
    ['9xl', 'medium'],
  ])(
    'maps display stop %s bare and with /%s weight suffix while preserving level',
    (scale, weight) => {
      const { rerender } = render(
        <Heading level={1} size={scale}>
          Hero title
        </Heading>,
      );
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveAttribute('data-level', '1');
      expect(heading).toHaveAttribute('data-size', scale);
      expect(heading).not.toHaveAttribute('data-weight');

      rerender(
        <Heading level={1} size={`${scale}/${weight}`}>
          Hero title
        </Heading>,
      );
      expect(heading).toHaveAttribute('data-size', scale);
      expect(heading).toHaveAttribute('data-weight', weight);
    },
  );
});
