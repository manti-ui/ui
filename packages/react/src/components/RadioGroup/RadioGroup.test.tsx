import type { CSSProperties } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { RadioGroup } from './RadioGroup.js';

describe('RadioGroup', () => {
  it('selects one option and reports its value', async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        label="Theme"
        items={[
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
        ]}
        onValueChange={onValueChange}
      />,
    );

    const dark = screen.getByRole('radio', { name: 'Dark' });
    fireEvent.click(dark);

    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith('dark'));
    expect(dark).toBeChecked();
  });

  it('wires item description to the hidden radio input via aria-describedby', () => {
    render(
      <RadioGroup
        label="Visibility"
        defaultValue="public"
        items={[
          {
            value: 'public',
            label: 'Public',
            description: 'Anyone on the web can view this page.',
          },
          {
            value: 'team only',
            label: 'Team only',
            description: 'Restricted to workspace members.',
          },
          {
            value: 'private',
            label: 'Private',
          },
        ]}
      />,
    );

    const publicRadio = screen.getByRole('radio', { name: 'Public' });
    const publicItem = publicRadio.closest<HTMLElement>('[data-part="item"]');
    const publicDesc = publicItem?.querySelector<HTMLElement>(
      '[data-scope="radio-group"][data-part="item-description"]',
    );

    expect(publicDesc).toBeInTheDocument();
    expect(publicDesc?.id).toBeTruthy();
    expect(publicDesc).not.toHaveAttribute('aria-hidden');
    expect(publicRadio).toHaveAttribute('aria-describedby', publicDesc?.id);
    expect(publicRadio).toHaveAccessibleName('Public');
    expect(publicRadio).toHaveAccessibleDescription(
      'Anyone on the web can view this page.',
    );

    // Values containing whitespace still produce a single valid IDREF.
    const teamRadio = screen.getByRole('radio', { name: 'Team only' });
    const teamDescId = teamRadio.getAttribute('aria-describedby');
    expect(teamDescId).toBeTruthy();
    expect(teamDescId).not.toMatch(/\s/);
    expect(teamRadio).toHaveAccessibleDescription(
      'Restricted to workspace members.',
    );

    // Items without a description render no description part and no aria-describedby.
    const privateRadio = screen.getByRole('radio', { name: 'Private' });
    const privateItem = privateRadio.closest<HTMLElement>('[data-part="item"]');
    expect(
      privateItem?.querySelector('[data-part="item-description"]'),
    ).toBeNull();
    expect(privateRadio).not.toHaveAttribute('aria-describedby');
  });

  it('renders item icon in its own aria-hidden part and leaves plain items unchanged', () => {
    render(
      <RadioGroup
        label="Channel"
        items={[
          {
            value: 'email',
            label: 'Email',
            icon: <svg data-testid="mail-icon" aria-hidden="true" />,
          },
          {
            value: 'sms',
            label: 'SMS',
          },
        ]}
      />,
    );

    const emailRadio = screen.getByRole('radio', { name: 'Email' });
    const emailItem = emailRadio.closest<HTMLElement>('[data-part="item"]');
    const emailIcon = emailItem?.querySelector(
      '[data-scope="radio-group"][data-part="item-icon"]',
    );
    const emailText = emailItem?.querySelector('[data-part="item-text"]');

    expect(emailIcon).toBeInTheDocument();
    expect(emailIcon).toHaveAttribute('aria-hidden', 'true');
    expect(emailIcon?.contains(screen.getByTestId('mail-icon'))).toBe(true);
    expect(emailIcon?.nextElementSibling).toBe(emailText);
    expect(emailRadio).toHaveAccessibleName('Email');

    // Items without icon or description render only the baseline three parts.
    const smsRadio = screen.getByRole('radio', { name: 'SMS' });
    const smsItem = smsRadio.closest<HTMLElement>('[data-part="item"]');
    expect(
      Array.from(smsItem?.children ?? []).map((el) =>
        el.getAttribute('data-part'),
      ),
    ).toEqual(['hidden-input', 'item-control', 'item-text']);
    expect(smsRadio).not.toHaveAttribute('aria-describedby');
  });

  it('stamps data-layout and preserves single Tab stop and arrow-key navigation in card mode', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <div>
        <button type="button">Before</button>
        <RadioGroup
          label="Plan"
          layout="card"
          defaultValue="starter"
          onValueChange={onValueChange}
          style={{ '--manti-radio-group-columns': 2 } as CSSProperties}
          items={[
            {
              value: 'starter',
              label: 'Starter',
              description: 'For side projects.',
            },
            {
              value: 'pro',
              label: 'Pro',
              description: 'For growing teams.',
            },
            {
              value: 'legacy',
              label: 'Legacy',
              description: 'No longer available.',
              disabled: true,
            },
            {
              value: 'enterprise',
              label: 'Enterprise',
              description: 'Custom limits and SLA.',
            },
          ]}
        />
        <button type="button">After</button>
      </div>,
    );

    const group = screen.getByRole('radiogroup', { name: 'Plan' });
    expect(group).toHaveAttribute('data-layout', 'card');
    expect(group.style.getPropertyValue('--manti-radio-group-columns')).toBe(
      '2',
    );

    const beforeButton = screen.getByRole('button', { name: 'Before' });
    const afterButton = screen.getByRole('button', { name: 'After' });
    const starter = screen.getByRole('radio', { name: 'Starter' });
    const pro = screen.getByRole('radio', { name: 'Pro' });
    const enterprise = screen.getByRole('radio', { name: 'Enterprise' });

    // Tab enters the card group at a single stop (the checked radio) and exits on the next Tab.
    beforeButton.focus();
    await user.tab();
    expect(starter).toHaveFocus();
    await user.tab();
    expect(afterButton).toHaveFocus();

    // Return to the group via Shift+Tab and verify both arrow axes move selection, skipping disabled cards.
    await user.tab({ shift: true });
    expect(starter).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(pro).toBeChecked());
    expect(pro).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith('pro');

    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(enterprise).toBeChecked());
    expect(enterprise).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith('enterprise');

    await user.keyboard('{ArrowLeft}');
    await waitFor(() => expect(pro).toBeChecked());
    expect(pro).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith('pro');

    await user.keyboard('{ArrowUp}');
    await waitFor(() => expect(starter).toBeChecked());
    expect(starter).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith('starter');
  });
});
