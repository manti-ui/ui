import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import type { AnchorHTMLAttributes } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';
import { Menu } from './Menu.js';
import type { MenuActionCommand, MenuItem, MenuProps } from './Menu.js';

/** Opens a trigger-less menu from an outside button, as a key handler would. */
function Shortcut(props: Partial<MenuProps>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Outside
      </button>
      <button type="button">Elsewhere</button>
      <Menu
        ariaLabel="Jobs"
        open={open}
        onOpenChange={setOpen}
        items={[{ value: 'build', label: 'Build' }]}
        {...props}
      />
    </>
  );
}

async function openFromOutside() {
  const outside = screen.getByRole('button', { name: 'Outside' });
  outside.focus();
  fireEvent.click(outside);
  const menu = await screen.findByRole('menu');
  await waitFor(() => expect(menu).toHaveFocus());
  return { outside, menu };
}

describe('Menu', () => {
  it('selects the clicked item without prior pointer events', () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        items={[{ value: 'profile', label: 'Profile' }]}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'Profile' }));

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith('profile');
  });

  it('selects the pointed item exactly once', () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        items={[{ value: 'profile', label: 'Profile' }]}
        onSelect={onSelect}
      />,
    );

    const item = screen.getByRole('menuitem', { name: 'Profile' });
    fireEvent.pointerMove(item, { pointerType: 'mouse' });
    fireEvent.pointerDown(item, { pointerType: 'mouse' });
    fireEvent.click(item);

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith('profile');
  });

  it('selects the highlighted item from the keyboard', async () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        items={[
          { value: 'profile', label: 'Profile' },
          { value: 'settings', label: 'Settings' },
        ]}
        onSelect={onSelect}
      />,
    );

    // Focus stays on the menu itself — items are tracked with
    // `aria-activedescendant`, so keys are handled by the panel.
    const content = screen.getByRole('menu');
    fireEvent.keyDown(content, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(content).toHaveAttribute('aria-activedescendant'),
    );
    fireEvent.keyDown(content, { key: 'Enter' });

    // The machine activates the highlighted item through a real click, queued
    // on a microtask.
    await waitFor(() => expect(onSelect).toHaveBeenCalledOnce());
    expect(onSelect).toHaveBeenCalledWith('profile');
  });

  it('renders checkbox and radio items with checked semantics', () => {
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        items={[
          {
            type: 'checkbox',
            value: 'compact',
            label: 'Compact',
            checked: true,
          },
          {
            type: 'radio',
            value: 'dark',
            label: 'Dark',
            checked: false,
          },
        ]}
      />,
    );

    expect(
      screen.getByRole('menuitemcheckbox', { name: 'Compact' }),
    ).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('menuitemradio', { name: 'Dark' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  it('merges item props without losing machine behavior', () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        items={[
          {
            value: 'delete',
            label: 'Delete',
            tone: 'danger',
            itemProps: {
              'aria-label': 'Delete account',
              'data-testid': 'delete-item',
            },
          },
        ]}
        onSelect={onSelect}
      />,
    );

    const item = screen.getByTestId('delete-item');
    expect(item).toHaveAttribute('data-tone', 'danger');
    fireEvent.click(item);
    expect(onSelect).toHaveBeenCalledWith('delete');
  });

  it('reports selection to the root and the command', () => {
    const onSelect = vi.fn();
    const onItemSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        onSelect={onSelect}
        items={[
          {
            value: 'yogurt',
            label: 'Garlic yogurt',
            onSelect: onItemSelect,
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'Garlic yogurt' }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith('yogurt');
    expect(onItemSelect).toHaveBeenCalledExactlyOnceWith('yogurt');
  });

  it('opens a nested menu and selects its command through the root', async () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        onSelect={onSelect}
        items={[
          { value: 'new', label: 'New' },
          {
            type: 'submenu',
            value: 'share',
            label: 'Share',
            items: [
              { value: 'messages', label: 'Messages' },
              {
                type: 'submenu',
                value: 'more',
                label: 'More',
                items: [{ value: 'airdrop', label: 'AirDrop' }],
              },
            ],
          },
        ]}
      />,
    );

    const share = screen.getByRole('menuitem', { name: 'Share' });
    expect(share).toHaveAttribute('aria-haspopup', 'menu');
    fireEvent.click(share);

    await waitFor(() =>
      expect(
        screen.getByRole('menuitem', { name: 'Messages' }),
      ).toBeInTheDocument(),
    );
    expect(
      screen
        .getByRole('menuitem', { name: 'Messages' })
        .closest('[role="menu"]'),
    ).toHaveAttribute('data-nested');
    fireEvent.click(screen.getByRole('menuitem', { name: 'More' }));
    await screen.findByRole('menuitem', { name: 'AirDrop' });
    fireEvent.click(screen.getByRole('menuitem', { name: 'AirDrop' }));

    await waitFor(() => expect(onSelect).toHaveBeenCalledOnce());
    expect(onSelect).toHaveBeenCalledWith('airdrop');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('routes keyboard focus into and out of a submenu', async () => {
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        items={[
          {
            type: 'submenu',
            value: 'share',
            label: 'Share',
            items: [{ value: 'messages', label: 'Messages' }],
          },
        ]}
      />,
    );

    const rootMenu = screen.getByRole('menu');
    fireEvent.keyDown(rootMenu, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(rootMenu).toHaveAttribute('aria-activedescendant'),
    );
    fireEvent.keyDown(rootMenu, { key: 'ArrowRight' });

    await waitFor(() => expect(screen.getAllByRole('menu')).toHaveLength(2));
    const childMenu = screen.getAllByRole('menu')[1];
    fireEvent.keyDown(childMenu, { key: 'ArrowLeft' });

    await waitFor(() => expect(screen.getAllByRole('menu')).toHaveLength(1));
    await waitFor(() => expect(rootMenu).toHaveFocus());
  });

  it('does not open a disabled submenu', () => {
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        items={[
          {
            type: 'submenu',
            value: 'share',
            label: 'Share',
            disabled: true,
            items: [{ value: 'messages', label: 'Messages' }],
          },
        ]}
      />,
    );

    const share = screen.getByRole('menuitem', { name: 'Share' });
    expect(share).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(share);
    expect(
      screen.queryByRole('menuitem', { name: 'Messages' }),
    ).not.toBeInTheDocument();
  });

  it('honors a consumer preventing item activation', () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        defaultOpen
        items={[
          {
            value: 'delete',
            label: 'Delete',
            itemProps: {
              onClick: (event) => event.preventDefault(),
            },
          },
        ]}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('renders a trigger-less panel opened through `open`', () => {
    const { container } = render(
      <Menu
        open
        ariaLabel="Jobs"
        items={[{ value: 'build', label: 'Build' }]}
      />,
    );

    expect(screen.getByRole('menu', { name: 'Jobs' })).toBeInTheDocument();
    expect(
      container.ownerDocument.querySelector('[data-part="trigger"]'),
    ).toBeNull();
  });

  it('hands getAnchorRect to the machine as the positioning anchor', async () => {
    const getAnchorRect = vi.fn(() => ({
      x: 120,
      y: 40,
      width: 80,
      height: 24,
    }));
    render(
      <Menu
        open
        placement="bottom-start"
        getAnchorRect={getAnchorRect}
        items={[{ value: 'build', label: 'Build' }]}
      />,
    );

    // The popper only reads the rect when placing the panel, so a call proves
    // the option reached the machine's `positioning`. (jsdom has no layout,
    // so the resulting coordinates are not observable here.)
    await waitFor(() => expect(getAnchorRect).toHaveBeenCalled());
    const positioner = screen.getByRole('menu').parentElement!;
    expect(positioner).toHaveAttribute('data-part', 'positioner');
  });

  it('returns focus to the element focused before a trigger-less menu opened', async () => {
    render(<Shortcut />);
    const { outside, menu } = await openFromOutside();

    fireEvent.keyDown(menu, { key: 'Escape' });

    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(outside).toHaveFocus());
  });

  it('sends focus to finalFocusEl on close', async () => {
    render(
      <Shortcut
        finalFocusEl={() => screen.getByRole('button', { name: 'Elsewhere' })}
      />,
    );
    const { menu } = await openFromOutside();

    fireEvent.keyDown(menu, { key: 'Escape' });

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus(),
    );
  });

  it('leaves focus where the machine put it with restoreFocus={false}', async () => {
    render(<Shortcut restoreFocus={false} />);
    const { outside, menu } = await openFromOutside();

    fireEvent.keyDown(menu, { key: 'Escape' });

    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
    // Give any queued refocus the chance to run before asserting none did.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(outside).not.toHaveFocus();
    expect(document.activeElement).toBe(document.body);
  });

  it('returns focus to the trigger on close', async () => {
    render(
      <Menu
        trigger={<button type="button">Open</button>}
        items={[{ value: 'build', label: 'Build' }]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Open' });
    fireEvent.click(trigger);
    const menu = await screen.findByRole('menu');
    await waitFor(() => expect(menu).toHaveFocus());
    fireEvent.keyDown(menu, { key: 'Escape' });

    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('renders link items as anchors with menuitem semantics, highlight, and typeahead', async () => {
    render(
      <Menu
        trigger={<button type="button">Account</button>}
        defaultOpen
        items={[
          { value: 'profile', label: 'Profile', href: '/profile' },
          {
            value: 'docs',
            label: 'Documentation',
            href: 'https://manti.design',
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          { value: 'sign-out', label: 'Sign out' },
        ]}
      />,
    );

    const profile = screen.getByRole('menuitem', { name: 'Profile' });
    const docs = screen.getByRole('menuitem', { name: 'Documentation' });
    const signOut = screen.getByRole('menuitem', { name: 'Sign out' });

    expect(profile.tagName).toBe('A');
    expect(profile).toHaveAttribute('href', '/profile');
    expect(profile).toHaveAttribute('tabindex', '-1');
    expect(profile).toHaveAttribute('data-part', 'item');

    expect(docs.tagName).toBe('A');
    expect(docs).toHaveAttribute('href', 'https://manti.design');
    expect(docs).toHaveAttribute('target', '_blank');
    expect(docs).toHaveAttribute('rel', 'noopener noreferrer');

    expect(signOut.tagName).toBe('DIV');

    const content = screen.getByRole('menu');
    fireEvent.keyDown(content, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(profile).toHaveAttribute('data-highlighted', ''),
    );
    expect(content).toHaveAttribute('aria-activedescendant', profile.id);

    fireEvent.keyDown(content, { key: 'd' });
    await waitFor(() => expect(docs).toHaveAttribute('data-highlighted', ''));
    expect(content).toHaveAttribute('aria-activedescendant', docs.id);
  });

  it('activates a link item on click and keyboard Enter and closes the menu', async () => {
    const onSelect = vi.fn();
    const clickSpy = vi.fn();
    const suppressNav = (event: MouseEvent) => {
      clickSpy(event.defaultPrevented);
      event.preventDefault();
    };
    window.addEventListener('click', suppressNav);
    try {
      const { unmount } = render(
        <Menu
          trigger={<button type="button">Account</button>}
          defaultOpen
          onSelect={onSelect}
          items={[{ value: 'profile', label: 'Profile', href: '/profile' }]}
        />,
      );

      fireEvent.click(screen.getByRole('menuitem', { name: 'Profile' }));

      expect(onSelect).toHaveBeenCalledExactlyOnceWith('profile');
      expect(clickSpy).toHaveBeenCalledWith(false);
      await waitFor(() =>
        expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
      );

      unmount();
      onSelect.mockClear();
      clickSpy.mockClear();

      render(
        <Menu
          trigger={<button type="button">Account</button>}
          defaultOpen
          onSelect={onSelect}
          items={[{ value: 'profile', label: 'Profile', href: '/profile' }]}
        />,
      );

      const content = screen.getByRole('menu');
      fireEvent.keyDown(content, { key: 'ArrowDown' });
      await waitFor(() =>
        expect(content).toHaveAttribute('aria-activedescendant'),
      );
      fireEvent.keyDown(content, { key: 'Enter' });

      await waitFor(() =>
        expect(onSelect).toHaveBeenCalledExactlyOnceWith('profile'),
      );
      expect(clickSpy).toHaveBeenCalledWith(false);
      await waitFor(() =>
        expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
      );
    } finally {
      window.removeEventListener('click', suppressNav);
    }
  });

  it('routes keyboard Enter through the navigate prop and closes the menu', async () => {
    const navigate = vi.fn();
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Account</button>}
        defaultOpen
        navigate={navigate}
        onSelect={onSelect}
        items={[{ value: 'settings', label: 'Settings', href: '/settings' }]}
      />,
    );

    const content = screen.getByRole('menu');
    const settings = screen.getByRole('menuitem', { name: 'Settings' });
    fireEvent.keyDown(content, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(content).toHaveAttribute('aria-activedescendant', settings.id),
    );
    fireEvent.keyDown(content, { key: 'Enter' });

    await waitFor(() => expect(navigate).toHaveBeenCalledOnce());
    expect(navigate).toHaveBeenCalledWith(
      expect.objectContaining({
        value: 'settings',
        node: settings,
        href: expect.stringContaining('/settings'),
      }),
    );
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('settings');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
  });

  it('does not prevent default or close the menu on middle-click, cmd-click, or ctrl-click', () => {
    const onSelect = vi.fn();
    const observedDefaultPrevented: boolean[] = [];
    const inspectAtWindow = (event: MouseEvent) => {
      observedDefaultPrevented.push(event.defaultPrevented);
      event.preventDefault();
    };
    window.addEventListener('click', inspectAtWindow);
    try {
      render(
        <Menu
          trigger={<button type="button">Account</button>}
          defaultOpen
          onSelect={onSelect}
          items={[{ value: 'profile', label: 'Profile', href: '/profile' }]}
        />,
      );

      const profile = screen.getByRole('menuitem', { name: 'Profile' });

      profile.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          metaKey: true,
        }),
      );
      profile.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          ctrlKey: true,
        }),
      );
      profile.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          button: 1,
        }),
      );

      expect(observedDefaultPrevented).toEqual([false, false, false]);

      const middleAuxClick = new MouseEvent('auxclick', {
        bubbles: true,
        cancelable: true,
        button: 1,
      });
      expect(profile.dispatchEvent(middleAuxClick)).toBe(true);
      expect(middleAuxClick.defaultPrevented).toBe(false);

      expect(onSelect).not.toHaveBeenCalled();
      expect(screen.getByRole('menu')).toBeInTheDocument();
    } finally {
      window.removeEventListener('click', inspectAtWindow);
    }
  });

  it('blocks navigation and selection on disabled link items', () => {
    const onSelect = vi.fn();
    const onItemClick = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Account</button>}
        defaultOpen
        onSelect={onSelect}
        items={[
          {
            value: 'admin',
            label: 'Admin',
            href: '/admin',
            disabled: true,
            itemProps: { onClick: onItemClick },
          },
        ]}
      />,
    );

    const admin = screen.getByRole('menuitem', { name: 'Admin' });
    expect(admin.tagName).toBe('A');
    expect(admin).toHaveAttribute('href', '/admin');
    expect(admin).toHaveAttribute('aria-disabled', 'true');
    expect(admin).toHaveAttribute('data-disabled', '');

    const clickEvent = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });
    admin.dispatchEvent(clickEvent);
    expect(clickEvent.defaultPrevented).toBe(true);

    const auxClickEvent = new MouseEvent('auxclick', {
      bubbles: true,
      cancelable: true,
      button: 1,
    });
    admin.dispatchEvent(auxClickEvent);
    expect(auxClickEvent.defaultPrevented).toBe(true);

    expect(onItemClick).not.toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('supports router Link components through the polymorphic as prop', async () => {
    const routerNavigate = vi.fn();
    const nextPush = vi.fn();

    interface RouterLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
      to: string;
    }
    function RouterLink({ to, onClick, ...rest }: RouterLinkProps) {
      return (
        <a
          href={to}
          {...rest}
          onClick={(event) => {
            onClick?.(event);
            if (
              !event.defaultPrevented &&
              event.button === 0 &&
              !event.metaKey &&
              !event.ctrlKey
            ) {
              event.preventDefault();
              routerNavigate(to);
            }
          }}
        />
      );
    }

    interface NextLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
      href: string;
      prefetch?: boolean;
    }
    function NextLink({ href, prefetch, onClick, ...rest }: NextLinkProps) {
      return (
        <a
          href={href}
          data-prefetch={prefetch === false ? 'false' : 'true'}
          {...rest}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented && !event.metaKey && !event.ctrlKey) {
              event.preventDefault();
              nextPush(href);
            }
          }}
        />
      );
    }

    const typedProfile: MenuActionCommand<typeof RouterLink> = {
      value: 'profile',
      label: 'Profile',
      as: RouterLink,
      to: '/profile',
    };

    const items: MenuItem[] = [
      typedProfile,
      {
        value: 'billing',
        label: 'Billing',
        as: RouterLink,
        itemProps: { to: '/billing' },
      },
      {
        value: 'settings',
        label: 'Settings',
        as: NextLink,
        href: '/settings',
        prefetch: false,
      },
    ];

    const onSelect = vi.fn();
    const { unmount } = render(
      <Menu
        trigger={<button type="button">Account</button>}
        defaultOpen
        onSelect={onSelect}
        items={items}
      />,
    );

    const profile = screen.getByRole('menuitem', { name: 'Profile' });
    const billing = screen.getByRole('menuitem', { name: 'Billing' });
    const settings = screen.getByRole('menuitem', { name: 'Settings' });

    expect(profile.tagName).toBe('A');
    expect(profile).toHaveAttribute('href', '/profile');
    expect(billing.tagName).toBe('A');
    expect(billing).toHaveAttribute('href', '/billing');
    expect(settings.tagName).toBe('A');
    expect(settings).toHaveAttribute('href', '/settings');
    expect(settings).toHaveAttribute('data-prefetch', 'false');

    fireEvent.click(profile);
    expect(routerNavigate).toHaveBeenCalledExactlyOnceWith('/profile');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('profile');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );

    unmount();
    onSelect.mockClear();

    render(
      <Menu
        trigger={<button type="button">Account</button>}
        defaultOpen
        onSelect={onSelect}
        items={items}
      />,
    );

    const content = screen.getByRole('menu');
    fireEvent.keyDown(content, { key: 's' });
    await waitFor(() =>
      expect(
        screen.getByRole('menuitem', { name: 'Settings' }),
      ).toHaveAttribute('data-highlighted', ''),
    );
    fireEvent.keyDown(content, { key: 'Enter' });

    await waitFor(() =>
      expect(nextPush).toHaveBeenCalledExactlyOnceWith('/settings'),
    );
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('settings');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
  });

  it('activates link items inside nested submenus with Enter and closes the tree', async () => {
    const navigate = vi.fn();
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Workspace</button>}
        defaultOpen
        navigate={navigate}
        onSelect={onSelect}
        items={[
          {
            type: 'submenu',
            value: 'account',
            label: 'Account',
            items: [{ value: 'profile', label: 'Profile', href: '/profile' }],
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'Account' }));
    const profile = await screen.findByRole('menuitem', { name: 'Profile' });
    const submenu = profile.closest('[role="menu"]')!;
    fireEvent.keyDown(submenu, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(profile).toHaveAttribute('data-highlighted', ''),
    );
    fireEvent.keyDown(submenu, { key: 'Enter' });

    await waitFor(() => expect(navigate).toHaveBeenCalledOnce());
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('profile');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
  });

  it('renders footer inside the floating panel outside role="menu" without breaking arrows or typeahead', async () => {
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Account</button>}
        defaultOpen
        onSelect={onSelect}
        items={[
          { value: 'profile', label: 'Profile' },
          { value: 'settings', label: 'Settings' },
        ]}
        footer={
          <SegmentedControl
            defaultValue="light"
            rootProps={{ 'aria-label': 'Theme' }}
            items={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        }
      />,
    );

    const menu = screen.getByRole('menu');
    const panel = menu.closest('[data-scope="menu"][data-part="content"]')!;
    const footer = panel.querySelector(
      '[data-scope="menu"][data-part="footer"]',
    )!;
    const radioGroup = screen.getByRole('radiogroup', { name: 'Theme' });

    expect(panel).toBeInTheDocument();
    expect(panel.contains(menu)).toBe(true);
    expect(panel.contains(footer)).toBe(true);
    expect(footer.contains(radioGroup)).toBe(true);
    expect(menu.contains(footer)).toBe(false);
    expect(menu).toHaveAttribute('data-part', 'list');

    // Arrow navigation and typeahead stay strictly on the command items.
    const profile = screen.getByRole('menuitem', { name: 'Profile' });
    const settings = screen.getByRole('menuitem', { name: 'Settings' });

    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(profile).toHaveAttribute('data-highlighted', ''),
    );
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(settings).toHaveAttribute('data-highlighted', ''),
    );
    // ArrowDown past the last command does not enter the footer.
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(settings).toHaveAttribute('data-highlighted', '');

    // Typeahead matches only command labels, never footer labels ("Light"/"Dark").
    fireEvent.keyDown(menu, { key: 'p' });
    await waitFor(() =>
      expect(profile).toHaveAttribute('data-highlighted', ''),
    );
    fireEvent.keyDown(menu, { key: 'd' });
    expect(profile).toHaveAttribute('data-highlighted', '');
  });

  it('moves focus between role="menu" and footer with Tab / Shift+Tab and keeps menu open during footer interaction', async () => {
    const user = userEvent.setup();
    const onThemeChange = vi.fn();

    function AccountWithTheme() {
      const [theme, setTheme] = useState('light');
      return (
        <Menu
          trigger={<button type="button">Account</button>}
          items={[
            { value: 'profile', label: 'Profile' },
            { value: 'settings', label: 'Settings' },
          ]}
          footer={
            <SegmentedControl
              value={theme}
              onValueChange={(next) => {
                setTheme(next);
                onThemeChange(next);
              }}
              rootProps={{ 'aria-label': 'Theme' }}
              items={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'system', label: 'System' },
              ]}
            />
          }
        />
      );
    }

    render(<AccountWithTheme />);

    const trigger = screen.getByRole('button', { name: 'Account' });
    await user.click(trigger);

    const menu = await screen.findByRole('menu');
    await waitFor(() => expect(menu).toHaveFocus());

    // Highlight a command, then Tab into the footer's checked radio.
    await user.keyboard('{ArrowDown}');
    const profile = screen.getByRole('menuitem', { name: 'Profile' });
    await waitFor(() =>
      expect(profile).toHaveAttribute('data-highlighted', ''),
    );

    await user.tab();
    const lightRadio = screen.getByRole('radio', { name: 'Light' });
    await waitFor(() => expect(lightRadio).toHaveFocus());
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(profile).not.toHaveAttribute('data-highlighted');

    // Operating the embedded SegmentedControl by pointer keeps the menu open.
    await user.click(screen.getByText('Dark'));
    expect(onThemeChange).toHaveBeenCalledWith('dark');
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
    expect(screen.getByRole('menu')).toBeInTheDocument();

    // Shift+Tab moves focus back from footer to role="menu" and restores highlight.
    await user.tab({ shift: true });
    await waitFor(() => expect(menu).toHaveFocus());
    await waitFor(() =>
      expect(profile).toHaveAttribute('data-highlighted', ''),
    );
  });

  it('closes on Escape from the footer (even after clicking a focusable footer control) and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    const onFooterAction = vi.fn();

    render(
      <Menu
        trigger={<button type="button">Account</button>}
        items={[{ value: 'profile', label: 'Profile' }]}
        footer={
          <button type="button" onClick={onFooterAction}>
            Toggle theme
          </button>
        }
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Account' });
    await user.click(trigger);
    await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());

    // Click a focusable button inside the footer: menu stays open.
    const footerBtn = screen.getByRole('button', { name: 'Toggle theme' });
    await user.click(footerBtn);
    expect(onFooterAction).toHaveBeenCalledOnce();
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(footerBtn).toHaveFocus();

    // Press Escape from the footer: menu closes and focus returns to trigger.
    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('closes on an outside pointer press when footer is present while ignoring presses on the panel', async () => {
    const user = userEvent.setup();

    render(
      <>
        <button type="button">Outside target</button>
        <Menu
          trigger={<button type="button">Account</button>}
          items={[{ value: 'profile', label: 'Profile' }]}
          footer={
            <button type="button" onClick={() => {}}>
              Theme control
            </button>
          }
        />
      </>,
    );

    await user.click(screen.getByRole('button', { name: 'Account' }));
    const menu = await screen.findByRole('menu');
    const panel = menu.closest('[data-scope="menu"][data-part="content"]')!;

    // Pressing on the panel/footer keeps the menu open.
    await user.click(screen.getByRole('button', { name: 'Theme control' }));
    expect(panel).toBeInTheDocument();

    // Pressing outside closes the menu.
    await user.click(screen.getByRole('button', { name: 'Outside target' }));
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
  });

  it('returns focus to the prior element on Escape from footer in a trigger-less menu', async () => {
    const user = userEvent.setup();
    render(
      <Shortcut
        footer={
          <button type="button" onClick={() => {}}>
            Theme control
          </button>
        }
      />,
    );

    const { outside } = await openFromOutside();
    await user.tab();
    const footerBtn = screen.getByRole('button', { name: 'Theme control' });
    await waitFor(() => expect(footerBtn).toHaveFocus());

    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(outside).toHaveFocus());
  });

  it('does not render an empty footer wrapper when footer is false or null', () => {
    render(
      <Menu
        trigger={<button type="button">Account</button>}
        defaultOpen
        items={[{ value: 'profile', label: 'Profile' }]}
        footer={false}
      />,
    );

    const menu = screen.getByRole('menu');
    expect(menu).toHaveAttribute('data-part', 'content');
    expect(
      document.querySelector('[data-scope="menu"][data-part="footer"]'),
    ).toBeNull();
  });

  it('opens a grouped radio menu at its checked option on pointer and keyboard opens without first-item overwrite', async () => {
    const user = userEvent.setup();
    const models = Array.from({ length: 20 }, (_, index) => ({
      id: `model-${index + 1}`,
      name: `Model ${index + 1}`,
    }));
    const onHighlightChange = vi.fn();

    render(
      <Menu
        trigger={<button type="button">Model</button>}
        onHighlightChange={onHighlightChange}
        items={[
          {
            type: 'group',
            label: 'Model',
            items: models.map((model) => ({
              type: 'radio' as const,
              value: model.id,
              label: model.name,
              checked: model.id === 'model-15',
            })),
          },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Model' });

    // Pointer open highlights the checked 15th radio item.
    await user.click(trigger);
    const pointerMenu = await screen.findByRole('menu');
    const model1 = screen.getByRole('menuitemradio', { name: 'Model 1' });
    const model15 = screen.getByRole('menuitemradio', { name: 'Model 15' });
    await waitFor(() => {
      expect(model15).toHaveAttribute('data-highlighted', '');
      expect(pointerMenu).toHaveAttribute('aria-activedescendant', model15.id);
    });
    expect(model1).not.toHaveAttribute('data-highlighted');

    // Close and reopen from the keyboard (ArrowDown, Enter, Space, ArrowUp).
    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );

    for (const key of ['ArrowDown', 'Enter', ' ', 'ArrowUp'] as const) {
      onHighlightChange.mockClear();
      trigger.focus();
      fireEvent.keyDown(trigger, { key });

      const keyboardMenu = await screen.findByRole('menu');
      const firstRow = screen.getByRole('menuitemradio', { name: 'Model 1' });
      const checkedRow = screen.getByRole('menuitemradio', {
        name: 'Model 15',
      });
      const lastRow = screen.getByRole('menuitemradio', { name: 'Model 20' });

      // Wait across two animation frames so any deferred machine
      // `highlightFirstItem` / `highlightLastItem` would have run.
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );

      expect(checkedRow).toHaveAttribute('data-highlighted', '');
      expect(keyboardMenu).toHaveAttribute(
        'aria-activedescendant',
        checkedRow.id,
      );
      expect(firstRow).not.toHaveAttribute('data-highlighted');
      expect(lastRow).not.toHaveAttribute('data-highlighted');
      expect(onHighlightChange).not.toHaveBeenCalledWith('model-1');
      expect(onHighlightChange).not.toHaveBeenCalledWith('model-20');

      if (key === 'ArrowDown') {
        // Subsequent ArrowDown advances from the checked 15th row to the 16th.
        fireEvent.keyDown(keyboardMenu, { key: 'ArrowDown' });
        const model16 = screen.getByRole('menuitemradio', { name: 'Model 16' });
        await waitFor(() =>
          expect(model16).toHaveAttribute('data-highlighted', ''),
        );
        expect(onHighlightChange).toHaveBeenCalledWith('model-16');
      }

      fireEvent.keyDown(keyboardMenu, { key: 'Escape' });
      await waitFor(() =>
        expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
      );
    }
  });

  it('opens a menu with top-level checked radio items at the checked row', async () => {
    const user = userEvent.setup();
    render(
      <Menu
        trigger={<button type="button">Density</button>}
        items={[
          { type: 'radio', value: 'compact', label: 'Compact', checked: false },
          {
            type: 'radio',
            value: 'comfortable',
            label: 'Comfortable',
            checked: true,
          },
          {
            type: 'radio',
            value: 'spacious',
            label: 'Spacious',
            checked: false,
          },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Density' }));
    const comfortable = await screen.findByRole('menuitemradio', {
      name: 'Comfortable',
    });
    await waitFor(() =>
      expect(comfortable).toHaveAttribute('data-highlighted', ''),
    );
  });

  it('scrolls the highlighted row into view inside the menu panel on both keyboard and pointer opens', async () => {
    const user = userEvent.setup();
    const scrollIntoViewSpy = vi.fn();
    const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = scrollIntoViewSpy;

    try {
      render(
        <Menu
          trigger={<button type="button">Model</button>}
          items={[
            {
              type: 'group',
              label: 'Model',
              items: Array.from({ length: 20 }, (_, index) => ({
                type: 'radio' as const,
                value: `model-${index + 1}`,
                label: `Model ${index + 1}`,
                checked: index + 1 === 15,
              })),
            },
          ]}
        />,
      );

      const trigger = screen.getByRole('button', { name: 'Model' });

      // Pointer open scrolls the checked 15th item into view.
      await user.click(trigger);
      const pointerTarget = await screen.findByRole('menuitemradio', {
        name: 'Model 15',
      });
      await waitFor(() =>
        expect(scrollIntoViewSpy).toHaveBeenCalledWith({ block: 'nearest' }),
      );
      expect(scrollIntoViewSpy.mock.instances).toContain(pointerTarget);

      // Close, then open by keyboard.
      scrollIntoViewSpy.mockClear();
      await user.keyboard('{Escape}');
      await waitFor(() =>
        expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
      );

      trigger.focus();
      fireEvent.keyDown(trigger, { key: 'ArrowDown' });
      const keyboardTarget = await screen.findByRole('menuitemradio', {
        name: 'Model 15',
      });
      await waitFor(() =>
        expect(scrollIntoViewSpy).toHaveBeenCalledWith({ block: 'nearest' }),
      );
      expect(scrollIntoViewSpy.mock.instances).toContain(keyboardTarget);
    } finally {
      HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it('adjusts panel scrollTop directly when the menu list overflows its viewport', async () => {
    render(
      <Menu
        trigger={<button type="button">Model</button>}
        defaultOpen
        items={[
          {
            type: 'group',
            label: 'Model',
            items: Array.from({ length: 20 }, (_, index) => ({
              type: 'radio' as const,
              value: `model-${index + 1}`,
              label: `Model ${index + 1}`,
              checked: index + 1 === 15,
            })),
          },
        ]}
      />,
    );

    const menu = screen.getByRole('menu');
    const checkedRow = screen.getByRole('menuitemradio', { name: 'Model 15' });

    Object.defineProperty(menu, 'scrollHeight', {
      configurable: true,
      value: 640,
    });
    Object.defineProperty(menu, 'clientHeight', {
      configurable: true,
      value: 200,
    });
    Object.defineProperty(menu, 'offsetHeight', {
      configurable: true,
      value: 200,
    });
    menu.getBoundingClientRect = () =>
      ({
        top: 0,
        bottom: 200,
        height: 200,
        left: 0,
        right: 200,
        width: 200,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    checkedRow.getBoundingClientRect = () =>
      ({
        top: 448,
        bottom: 480,
        height: 32,
        left: 0,
        right: 200,
        width: 200,
        x: 0,
        y: 448,
        toJSON: () => ({}),
      }) as DOMRect;

    await waitFor(() => expect(menu.scrollTop).toBeGreaterThan(0));
    expect(menu.scrollTop).toBe(280);
  });

  it('lets controlled highlightedValue override the checked radio default and reports changes via onHighlightChange', async () => {
    const user = userEvent.setup();
    const observed: Array<string | null> = [];

    function ControlledHighlightMenu() {
      const [highlighted, setHighlighted] = useState<string | null>('model-3');
      return (
        <Menu
          trigger={<button type="button">Model</button>}
          highlightedValue={highlighted}
          onHighlightChange={(value) => {
            observed.push(value);
            setHighlighted(value);
          }}
          items={[
            {
              type: 'group',
              label: 'Model',
              items: [
                {
                  type: 'radio',
                  value: 'model-1',
                  label: 'Model 1',
                  checked: false,
                },
                {
                  type: 'radio',
                  value: 'model-2',
                  label: 'Model 2',
                  checked: false,
                },
                {
                  type: 'radio',
                  value: 'model-3',
                  label: 'Model 3',
                  checked: false,
                },
                {
                  type: 'radio',
                  value: 'model-4',
                  label: 'Model 4',
                  checked: false,
                },
                {
                  type: 'radio',
                  value: 'model-5',
                  label: 'Model 5',
                  checked: true,
                },
              ],
            },
          ]}
        />
      );
    }

    render(<ControlledHighlightMenu />);

    const trigger = screen.getByRole('button', { name: 'Model' });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });

    const menu = await screen.findByRole('menu');
    const model1 = screen.getByRole('menuitemradio', { name: 'Model 1' });
    const model3 = screen.getByRole('menuitemradio', { name: 'Model 3' });
    const model4 = screen.getByRole('menuitemradio', { name: 'Model 4' });
    const model5 = screen.getByRole('menuitemradio', { name: 'Model 5' });

    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );

    // Controlled `highlightedValue="model-3"` wins over checked `model-5` and is
    // not overwritten by `highlightFirstItem` (`model-1`).
    expect(model3).toHaveAttribute('data-highlighted', '');
    expect(model1).not.toHaveAttribute('data-highlighted');
    expect(model5).not.toHaveAttribute('data-highlighted');
    expect(observed).toEqual([]);

    // Moving the highlight fires `onHighlightChange` with the new value.
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await waitFor(() => expect(model4).toHaveAttribute('data-highlighted', ''));
    expect(observed).toContain('model-4');

    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    await waitFor(() => expect(model3).toHaveAttribute('data-highlighted', ''));
    expect(observed[observed.length - 1]).toBe('model-3');

    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
    expect(observed[observed.length - 1]).toBeNull();
  });

  it('respects controlled highlightedValue={null} over a checked radio item', async () => {
    const user = userEvent.setup();
    render(
      <Menu
        trigger={<button type="button">Model</button>}
        highlightedValue={null}
        items={[
          { type: 'radio', value: 'a', label: 'Alpha', checked: true },
          { type: 'radio', value: 'b', label: 'Beta', checked: false },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Model' }));
    const alpha = await screen.findByRole('menuitemradio', { name: 'Alpha' });
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );

    expect(alpha).not.toHaveAttribute('data-highlighted');
  });

  it('lets defaultHighlightedValue win over a checked radio item even after trigger focus', async () => {
    const onHighlightChange = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Model</button>}
        defaultHighlightedValue="beta"
        onHighlightChange={onHighlightChange}
        items={[
          { type: 'radio', value: 'alpha', label: 'Alpha', checked: false },
          { type: 'radio', value: 'beta', label: 'Beta', checked: false },
          { type: 'radio', value: 'gamma', label: 'Gamma', checked: true },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Model' });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'Enter' });

    const menu = await screen.findByRole('menu');
    const alpha = screen.getByRole('menuitemradio', { name: 'Alpha' });
    const beta = screen.getByRole('menuitemradio', { name: 'Beta' });
    const gamma = screen.getByRole('menuitemradio', { name: 'Gamma' });

    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );

    expect(beta).toHaveAttribute('data-highlighted', '');
    expect(alpha).not.toHaveAttribute('data-highlighted');
    expect(gamma).not.toHaveAttribute('data-highlighted');

    // Still uncontrolled: ArrowDown moves to Gamma and notifies onHighlightChange.
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await waitFor(() => expect(gamma).toHaveAttribute('data-highlighted', ''));
    expect(onHighlightChange).toHaveBeenCalledWith('gamma');
  });

  it('fires onHighlightChange as highlight moves in a plain menu with no checked radio item', async () => {
    const onHighlightChange = vi.fn();
    render(
      <Menu
        trigger={<button type="button">Actions</button>}
        onHighlightChange={onHighlightChange}
        items={[
          { value: 'edit', label: 'Edit' },
          { value: 'duplicate', label: 'Duplicate' },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Actions' });
    fireEvent.click(trigger);
    const menu = await screen.findByRole('menu');

    // Pointer open on a plain menu highlights nothing.
    expect(screen.getByRole('menuitem', { name: 'Edit' })).not.toHaveAttribute(
      'data-highlighted',
    );
    expect(onHighlightChange).not.toHaveBeenCalled();

    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await waitFor(() => expect(onHighlightChange).toHaveBeenCalledWith('edit'));

    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(onHighlightChange).toHaveBeenCalledWith('duplicate'),
    );

    fireEvent.keyDown(menu, { key: 'Escape' });
    await waitFor(() => expect(onHighlightChange).toHaveBeenCalledWith(null));
  });

  it('highlights the checked radio option inside a menu with a footer slot', async () => {
    const user = userEvent.setup();
    render(
      <Menu
        trigger={<button type="button">Model</button>}
        items={[
          { type: 'radio', value: 'a', label: 'Alpha', checked: false },
          { type: 'radio', value: 'b', label: 'Beta', checked: true },
        ]}
        footer={
          <SegmentedControl
            defaultValue="dark"
            rootProps={{ 'aria-label': 'Theme' }}
            items={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        }
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Model' }));
    const beta = await screen.findByRole('menuitemradio', { name: 'Beta' });
    await waitFor(() => expect(beta).toHaveAttribute('data-highlighted', ''));
  });

  it('opens a submenu containing a checked radio item at the checked row from the keyboard', async () => {
    render(
      <Menu
        trigger={<button type="button">Settings</button>}
        defaultOpen
        items={[
          {
            type: 'submenu',
            value: 'theme',
            label: 'Theme',
            items: [
              { type: 'radio', value: 'light', label: 'Light', checked: false },
              { type: 'radio', value: 'dark', label: 'Dark', checked: false },
              {
                type: 'radio',
                value: 'system',
                label: 'System',
                checked: true,
              },
            ],
          },
        ]}
      />,
    );

    const rootMenu = screen.getByRole('menu');
    fireEvent.keyDown(rootMenu, { key: 'ArrowDown' });
    await waitFor(() =>
      expect(rootMenu).toHaveAttribute('aria-activedescendant'),
    );
    fireEvent.keyDown(rootMenu, { key: 'ArrowRight' });

    const system = await screen.findByRole('menuitemradio', { name: 'System' });
    const light = screen.getByRole('menuitemradio', { name: 'Light' });

    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );

    expect(system).toHaveAttribute('data-highlighted', '');
    expect(light).not.toHaveAttribute('data-highlighted');
  });
});
