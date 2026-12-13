import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button.js';

describe('Button', () => {
  it('forwards a button ref and exposes icon anatomy', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} leadingIcon={<svg data-testid="icon" />}>
        Save
      </Button>,
    );

    expect(ref.current).toBe(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute(
      'data-part',
      'leading-icon',
    );
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('renders a type-safe anchor and blocks it while disabled', () => {
    const onClick = vi.fn();
    render(
      <Button as="a" href="/settings" disabled onClick={onClick}>
        Settings
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Settings' });
    expect(link).toHaveAttribute('href', '/settings');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('wraps by default and exposes data-no-wrap only when noWrap is true', () => {
    const { rerender } = render(<Button>Mark Ada paid me</Button>);
    const button = screen.getByRole('button', { name: 'Mark Ada paid me' });
    expect(button).not.toHaveAttribute('data-no-wrap');

    rerender(<Button noWrap>Mark Ada paid me</Button>);
    expect(button).toHaveAttribute('data-no-wrap', 'true');

    rerender(<Button noWrap={false}>Mark Ada paid me</Button>);
    expect(button).not.toHaveAttribute('data-no-wrap');
  });

  it('marks iconOnly buttons and keeps wrapped label content in the DOM while loading', () => {
    const { rerender } = render(
      <Button iconOnly aria-label="More options">
        <span aria-hidden="true">⋯</span>
      </Button>,
    );
    const iconButton = screen.getByRole('button', { name: 'More options' });
    expect(iconButton).toHaveAttribute('data-icon-only', 'true');

    rerender(<Button loading>Mark Ada paid me for this month</Button>);
    const loadingButton = screen.getByRole('button', {
      name: 'Mark Ada paid me for this month',
    });
    expect(loadingButton).toHaveAttribute('data-loading', 'true');
    expect(loadingButton).toHaveAttribute('aria-busy', 'true');
    expect(
      loadingButton.querySelector('[data-part="spinner"]'),
    ).toBeInTheDocument();
    expect(
      loadingButton.querySelector('[data-part="label"]'),
    ).toHaveTextContent('Mark Ada paid me for this month');
  });

  it('renders link variant with its data-variant attribute', () => {
    render(
      <Button as="a" variant="link" href="https://manti.design">
        manti.design
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'manti.design' });
    expect(link).toHaveAttribute('data-variant', 'link');
  });
});
