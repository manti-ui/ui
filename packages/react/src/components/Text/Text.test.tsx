import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Text } from './Text.js';
import type { TextScale, TextWeight } from './Text.js';

describe('Text', () => {
  it('maps compound type size and line clamp to data and custom properties', () => {
    render(
      <Text size="lg/semibold" emphasis="muted" lineClamp={2}>
        Supporting copy
      </Text>,
    );

    const text = screen.getByText('Supporting copy');
    expect(text).toHaveAttribute('data-size', 'lg');
    expect(text).toHaveAttribute('data-weight', 'semibold');
    expect(text).toHaveAttribute('data-emphasis', 'muted');
    expect(text).toHaveAttribute('data-line-clamp', '2');
    expect(text.style.getPropertyValue('--_line-clamp')).toBe('2');
  });

  it.each<[TextScale, TextWeight]>([
    ['6xl', 'regular'],
    ['7xl', 'medium'],
    ['8xl', 'semibold'],
    ['9xl', 'bold'],
  ])(
    'maps display stop %s bare and with /%s weight suffix',
    (scale, weight) => {
      const { rerender } = render(<Text size={scale}>Display copy</Text>);
      const text = screen.getByText('Display copy');
      expect(text).toHaveAttribute('data-size', scale);
      expect(text).not.toHaveAttribute('data-weight');

      rerender(<Text size={`${scale}/${weight}`}>Display copy</Text>);
      expect(text).toHaveAttribute('data-size', scale);
      expect(text).toHaveAttribute('data-weight', weight);
    },
  );

  it('omits data-text-style by default and composes textStyle="label" with size, emphasis, and variant', () => {
    const { rerender } = render(<Text>Plain copy</Text>);
    const text = screen.getByText('Plain copy');
    expect(text).not.toHaveAttribute('data-text-style');

    rerender(
      <Text
        textStyle="label"
        size="xs/semibold"
        emphasis="muted"
        variant="primary"
      >
        Plain copy
      </Text>,
    );
    expect(text).toHaveAttribute('data-text-style', 'label');
    expect(text).toHaveAttribute('data-size', 'xs');
    expect(text).toHaveAttribute('data-weight', 'semibold');
    expect(text).toHaveAttribute('data-emphasis', 'muted');
    expect(text).toHaveAttribute('data-variant', 'primary');
  });
});
