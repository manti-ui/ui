import { useReducer, useState } from 'react';
import { Button, Calendar, Card, Switch, Text } from '@manti-ui/react';

import { FocusDial } from './FocusDial.js';
import type { PreviewTheme } from './LandingHero.js';

// Sample sessions, in minutes. Use ISO days and UTC for stable prerendering.
const sampleWeeks = [
  [110, 195, 130, 235, 155, 95, 60],
  [60, 120, 90, 150, 185, 80, 30],
  [145, 75, 205, 165, 130, 45, 85],
];
const initialDay = '2026-09-16';
const dayMs = 24 * 60 * 60 * 1000;
const firstMonday = Date.parse('2026-09-14');
const month = new Intl.DateTimeFormat('en', {
  month: 'short',
  timeZone: 'UTC',
});
const weekday = new Intl.DateTimeFormat('en', {
  weekday: 'long',
  timeZone: 'UTC',
});

function sessionWeek(day: string, completed: Record<string, number>) {
  const week = Math.floor((Date.parse(day) - firstMonday) / (7 * dayMs));
  const sample = sampleWeeks[Math.abs(week) % sampleWeeks.length];
  return sample.map((minutes, index) => {
    const date = new Date(firstMonday + (week * 7 + index) * dayMs);
    const iso = date.toISOString().slice(0, 10);
    return {
      date,
      iso,
      name: weekday.format(date),
      minutes: minutes + (completed[iso] ?? 0),
    };
  });
}

function duration(minutes: number) {
  return Math.floor(minutes / 60) + 'h ' + (minutes % 60) + 'm';
}

function WeekChart({
  days,
  selected,
  onSelect,
  theme,
}: {
  days: ReturnType<typeof sessionWeek>;
  selected: string;
  onSelect: (day: string) => void;
  theme: PreviewTheme;
}) {
  const start = days[0].date;
  const end = days[6].date;
  const total = days.reduce((sum, day) => sum + day.minutes, 0);
  const max = Math.max(...days.map((day) => day.minutes));
  const active = days.find((day) => day.iso === selected)!;

  return (
    <Card className="docs-focus-week">
      <div className="docs-week-heading">
        <Text as="strong" size="lg/semibold">
          Weekly focus
        </Text>
        <Text as="span" size="sm" emphasis="muted">
          {month.format(start)} {start.getUTCDate()} –{' '}
          {start.getUTCMonth() !== end.getUTCMonth() && month.format(end) + ' '}
          {end.getUTCDate()}
        </Text>
      </div>
      <div className="docs-week-summary" aria-live="polite" aria-atomic="true">
        <Text as="strong" size="3xl/bold">
          {duration(total)}
        </Text>
        <Text as="span" size="sm" emphasis="muted">
          {active.name.slice(0, 3)} · {duration(active.minutes)}
        </Text>
      </div>
      <div className="docs-week-plot" role="group" aria-label="Focus by day">
        {days.map(({ iso, name, minutes }) => (
          <Button
            key={name}
            appearance="ghost"
            variant={theme}
            className="docs-week-day"
            aria-label={name + ', ' + duration(minutes)}
            aria-pressed={iso === selected}
            onClick={() => onSelect(iso)}
          >
            <span className="docs-week-track" aria-hidden="true">
              <span
                className="docs-week-bar"
                style={{ height: (minutes / max) * 100 + '%' }}
              />
            </span>
            {name.slice(0, 1)}
          </Button>
        ))}
      </div>
    </Card>
  );
}

export function FocusSession({
  theme,
  quiet,
  onQuietChange,
}: {
  theme: PreviewTheme;
  quiet: boolean;
  onQuietChange: (quiet: boolean) => void;
}) {
  const [day, setDay] = useState(initialDay);
  const [completed, setCompleted] = useState<Record<string, number>>({});
  const days = sessionWeek(day, completed);
  // The calendar owns its visible month. Recenter it only when a day is
  // picked outside it, so keyboard navigation within the grid keeps focus.
  const [calendarKey, recenter] = useReducer((n: number) => n + 1, 0);
  function selectBar(iso: string) {
    setDay(iso);
    recenter();
  }
  function logSession(startedOn: string, minutes: number) {
    setCompleted((previous) => ({
      ...previous,
      [startedOn]: (previous[startedOn] ?? 0) + minutes,
    }));
  }
  return (
    <div className="docs-focus-session" data-variant={theme}>
      <Card className="docs-focus-calendar">
        <Calendar
          key={calendarKey}
          locale="en-US"
          startOfWeek={1}
          variant={theme}
          value={[day]}
          onValueChange={([next]) => {
            // Calendar accepts ISO days but Zag returns the formatted en-US label.
            if (next)
              setDay(next.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, '$3-$1-$2'));
          }}
        />
      </Card>
      <FocusDial theme={theme} day={day} onComplete={logSession} />
      <div className="docs-focus-summary">
        <WeekChart
          days={days}
          selected={day}
          onSelect={selectBar}
          theme={theme}
        />
        <Card className="docs-focus-setting">
          <Switch checked={quiet} onCheckedChange={onQuietChange}>
            <Text as="strong" size="lg/semibold">
              Focus mode
            </Text>
            <Text as="span" size="sm" emphasis="muted">
              Dim the background
            </Text>
          </Switch>
        </Card>
      </div>
    </div>
  );
}
