import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { resetWarningsForTest } from '../../internal/warn.js';
import { Badge } from './Badge.js';
import type { BadgeAppearance } from './Badge.js';

describe('Badge', () => {
  beforeEach(() => {
    resetWarningsForTest();
  });

  it('renders its variant, appearance, size, and optional status dot', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <Badge variant="success" size="md" dot>
        Ready
      </Badge>,
    );

    const badge = screen.getByText('Ready');
    expect(badge).toHaveAttribute('data-scope', 'badge');
    expect(badge).toHaveAttribute('data-variant', 'success');
    expect(badge).toHaveAttribute('data-appearance', 'solid');
    expect(badge).toHaveAttribute('data-size', 'md');
    expect(badge.querySelector('[data-part="dot"]')).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('defaults to neutral soft without warning when no props are passed', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Badge>Neutral</Badge>);

    const badge = screen.getByText('Neutral');
    expect(badge).toHaveAttribute('data-variant', 'secondary');
    expect(badge).toHaveAttribute('data-appearance', 'soft');
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('composes built-in and custom hues with every BadgeAppearance', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const appearances: BadgeAppearance[] = ['solid', 'soft', 'outline'];

    render(
      <>
        {appearances.map((appearance) => (
          <Badge
            key={`primary-${appearance}`}
            variant="primary"
            appearance={appearance}
          >
            primary-{appearance}
          </Badge>
        ))}
        {appearances.map((appearance) => (
          <Badge
            key={`ember-${appearance}`}
            variant="ember"
            appearance={appearance}
          >
            ember-{appearance}
          </Badge>
        ))}
      </>,
    );

    for (const appearance of appearances) {
      const primaryBadge = screen.getByText(`primary-${appearance}`);
      expect(primaryBadge).toHaveAttribute('data-variant', 'primary');
      expect(primaryBadge).toHaveAttribute('data-appearance', appearance);

      const customBadge = screen.getByText(`ember-${appearance}`);
      expect(customBadge).toHaveAttribute('data-variant', 'ember');
      expect(customBadge).toHaveAttribute('data-appearance', appearance);
    }

    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('maps legacy emphasis variants to data-appearance and warns once per alias in dev', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <>
        <Badge variant="secondary">secondary</Badge>
        <Badge variant="secondary">secondary-repeat</Badge>
        <Badge variant="outline">outline</Badge>
        <Badge variant="secondary" appearance="outline">
          secondary-override
        </Badge>
      </>,
    );

    expect(screen.getByText('secondary')).toHaveAttribute(
      'data-appearance',
      'soft',
    );
    expect(screen.getByText('outline')).toHaveAttribute(
      'data-appearance',
      'outline',
    );
    expect(screen.getByText('secondary-override')).toHaveAttribute(
      'data-appearance',
      'outline',
    );
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  it('forwards refs and native props through the polymorphic root', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <Badge as="a" href="/status" ref={ref}>
        Status
      </Badge>,
    );

    expect(ref.current).toBe(screen.getByRole('link', { name: 'Status' }));
  });
});
