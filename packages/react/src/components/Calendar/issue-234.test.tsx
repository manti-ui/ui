import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Calendar } from './Calendar.js';
import { DatePicker } from '../DatePicker/DatePicker.js';

function ControlledCalendar({ locale }: { locale: string }) {
  const [date, setDate] = useState('2026-12-22');
  return (
    <>
      <output data-testid="value">{date}</output>
      <Calendar
        locale={locale}
        startOfWeek={1}
        value={[date]}
        onValueChange={(vals) => {
          if (vals[0]) setDate(vals[0]);
        }}
      />
    </>
  );
}

function ControlledDatePicker({ locale }: { locale: string }) {
  const [date, setDate] = useState('2026-12-22');
  return (
    <>
      <output data-testid="value">{date}</output>
      <DatePicker
        label="Date"
        locale={locale}
        value={[date]}
        onValueChange={(vals) => {
          if (vals[0]) setDate(vals[0]);
        }}
      />
    </>
  );
}

const day = (iso: string) =>
  document.querySelector<HTMLElement>(
    `[data-part="table-cell-trigger"][data-value="${iso}"]`,
  )!;

describe('issue #234: onValueChange emits ISO dates regardless of locale', () => {
  for (const locale of ['tr-TR', 'de-DE', 'en-GB']) {
    it(`Calendar controlled selection round-trips with locale ${locale}`, async () => {
      render(<ControlledCalendar locale={locale} />);
      await userEvent.click(day('2026-12-21'));
      expect(screen.getByTestId('value')).toHaveTextContent('2026-12-21');
      expect(day('2026-12-21').closest('td')).toHaveAttribute(
        'aria-selected',
        'true',
      );
    });

    it(`DatePicker controlled selection round-trips with locale ${locale}`, async () => {
      render(<ControlledDatePicker locale={locale} />);
      await userEvent.click(
        screen.getByRole('button', { name: 'Open calendar' }),
      );
      await waitFor(() => expect(day('2026-12-21')).toBeTruthy());
      await userEvent.click(day('2026-12-21'));
      expect(screen.getByTestId('value')).toHaveTextContent('2026-12-21');
    });
  }

  it('Calendar emits ISO strings for multiple selection', async () => {
    const onValueChange = vi.fn();
    render(
      <Calendar
        locale="de-DE"
        selectionMode="multiple"
        defaultValue={['2026-12-22']}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(day('2026-12-21'));
    expect(onValueChange).toHaveBeenCalledWith(['2026-12-21', '2026-12-22']);
  });

  it('keeps emitting ISO strings for en-US', async () => {
    const onValueChange = vi.fn();
    render(
      <Calendar
        locale="en-US"
        defaultValue={['2026-12-22']}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(day('2026-12-21'));
    expect(onValueChange).toHaveBeenCalledWith(['2026-12-21']);
  });
});
