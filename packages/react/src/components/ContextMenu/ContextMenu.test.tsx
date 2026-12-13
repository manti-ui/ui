import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AnchorHTMLAttributes } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';
import { ContextMenu } from './ContextMenu.js';

describe('ContextMenu', () => {
  it('renders the declarative items shorthand around its target region', () => {
    const onSelect = vi.fn();
    render(
      <ContextMenu
        defaultOpen
        items={[{ value: 'copy', label: 'Copy', shortcut: '⌘C' }]}
        onSelect={onSelect}
      >
        <p>Right-click me</p>
      </ContextMenu>,
    );

    expect(screen.getByText('Right-click me')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: /Copy/ }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith('copy');
  });

  it('opens nested items with the same declarative model', async () => {
    const onSelect = vi.fn();
    render(
      <ContextMenu
        defaultOpen
        onSelect={onSelect}
        items={[
          {
            type: 'submenu',
            value: 'share',
            label: 'Share',
            items: [{ value: 'copy-link', label: 'Copy link' }],
          },
        ]}
      >
        <p>Right-click me</p>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'Share' }));
    await screen.findByRole('menuitem', { name: 'Copy link' });
    fireEvent.click(screen.getByRole('menuitem', { name: 'Copy link' }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith('copy-link');
  });

  it('renders link items and polymorphic router links through the shared MenuItems model', async () => {
    const navigate = vi.fn();
    const onSelect = vi.fn();

    function RouterLink({
      to,
      ...rest
    }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
      return <a href={to} {...rest} />;
    }

    render(
      <ContextMenu
        defaultOpen
        navigate={navigate}
        onSelect={onSelect}
        items={[
          { value: 'open', label: 'Open details', href: '/items/42' },
          {
            value: 'edit',
            label: 'Edit page',
            as: RouterLink,
            to: '/items/42/edit',
          },
        ]}
      >
        <p>Right-click me</p>
      </ContextMenu>,
    );

    const openLink = screen.getByRole('menuitem', { name: 'Open details' });
    const editLink = screen.getByRole('menuitem', { name: 'Edit page' });

    expect(openLink.tagName).toBe('A');
    expect(openLink).toHaveAttribute('href', '/items/42');
    expect(editLink.tagName).toBe('A');
    expect(editLink).toHaveAttribute('href', '/items/42/edit');

    const content = screen.getByRole('menu');
    fireEvent.keyDown(content, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(openLink).toHaveAttribute('data-highlighted', ''),
    );
    fireEvent.keyDown(content, { key: 'Enter' });

    await waitFor(() => expect(navigate).toHaveBeenCalledOnce());
    expect(navigate).toHaveBeenCalledWith(
      expect.objectContaining({
        value: 'open',
        node: openLink,
        href: expect.stringContaining('/items/42'),
      }),
    );
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('open');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
  });

  it('renders a non-command footer outside role="menu" with Tab focus, open-on-interact, and Escape dismissal', async () => {
    const user = userEvent.setup();
    const onThemeChange = vi.fn();
    render(
      <ContextMenu
        items={[
          { value: 'copy', label: 'Copy' },
          { value: 'paste', label: 'Paste' },
        ]}
        footer={
          <SegmentedControl
            defaultValue="light"
            onValueChange={onThemeChange}
            rootProps={{ 'aria-label': 'Theme' }}
            items={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        }
      >
        <p>Right-click me</p>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText('Right-click me'), {
      clientX: 40,
      clientY: 60,
    });
    const menu = await screen.findByRole('menu');
    const panel = menu.closest('[data-scope="menu"][data-part="content"]')!;
    const footer = panel.querySelector(
      '[data-scope="menu"][data-part="footer"]',
    )!;
    expect(panel.contains(footer)).toBe(true);
    expect(menu.contains(footer)).toBe(false);

    // Tab moves from menu into footer; interacting keeps ContextMenu open.
    await waitFor(() => expect(menu).toHaveFocus());
    await user.tab();
    await waitFor(() =>
      expect(screen.getByRole('radio', { name: 'Light' })).toHaveFocus(),
    );
    await user.click(screen.getByText('Dark'));
    expect(onThemeChange).toHaveBeenCalledWith('dark');
    expect(screen.getByRole('menu')).toBeInTheDocument();

    // Escape closes the ContextMenu from the footer.
    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
  });

  it('opens a radio ContextMenu at its checked option and scrolls it into view', async () => {
    const scrollIntoViewSpy = vi.fn();
    const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = scrollIntoViewSpy;

    try {
      render(
        <ContextMenu
          items={[
            {
              type: 'group',
              label: 'Sort by',
              items: [
                { type: 'radio', value: 'name', label: 'Name', checked: false },
                { type: 'radio', value: 'date', label: 'Date', checked: false },
                { type: 'radio', value: 'size', label: 'Size', checked: true },
              ],
            },
          ]}
        >
          <p>Right-click me</p>
        </ContextMenu>,
      );

      fireEvent.contextMenu(screen.getByText('Right-click me'), {
        clientX: 40,
        clientY: 60,
      });

      const size = await screen.findByRole('menuitemradio', { name: 'Size' });
      const name = screen.getByRole('menuitemradio', { name: 'Name' });
      await waitFor(() => expect(size).toHaveAttribute('data-highlighted', ''));
      expect(name).not.toHaveAttribute('data-highlighted');
      await waitFor(() =>
        expect(scrollIntoViewSpy).toHaveBeenCalledWith({ block: 'nearest' }),
      );
      expect(scrollIntoViewSpy.mock.instances).toContain(size);
    } finally {
      HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it('supports controlled highlightedValue and onHighlightChange', async () => {
    const onHighlightChange = vi.fn();
    render(
      <ContextMenu
        defaultOpen
        highlightedValue="date"
        onHighlightChange={onHighlightChange}
        items={[
          { type: 'radio', value: 'name', label: 'Name', checked: false },
          { type: 'radio', value: 'date', label: 'Date', checked: false },
          { type: 'radio', value: 'size', label: 'Size', checked: true },
        ]}
      >
        <p>Right-click me</p>
      </ContextMenu>,
    );

    const date = screen.getByRole('menuitemradio', { name: 'Date' });
    const size = screen.getByRole('menuitemradio', { name: 'Size' });
    expect(date).toHaveAttribute('data-highlighted', '');
    expect(size).not.toHaveAttribute('data-highlighted');

    fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });
    await waitFor(() => expect(onHighlightChange).toHaveBeenCalledWith('size'));
  });
});
