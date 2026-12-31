import { useCallback, useEffect, useState } from 'react';
import { Button, Card, SegmentedControl, Text } from '@manti-ui/react';

import type { PreviewTheme } from './LandingHero.js';

const focus = { value: 'focus', label: 'Focus', minutes: 25 };
const modes = [
  focus,
  { value: 'short', label: 'Short break', minutes: 5 },
  { value: 'long', label: 'Long break', minutes: 15 },
];

const minute = 60_000;
const ticks = Array.from({ length: 120 }, (_, index) => ({
  path: index % 5 === 0 ? 'M120 3v20' : 'M120 3v12',
  rotation: `rotate(${index * 3} 120 120)`,
}));

function sessionFor(mode: typeof focus, minutes = mode.minutes) {
  return {
    mode,
    minutes,
    remaining: minutes * minute,
    deadline: null as number | null,
    startedOn: null as string | null,
  };
}

const twoDigits = (value: number) => String(value).padStart(2, '0');

export function FocusDial({
  theme,
  day,
  onComplete,
}: {
  theme: PreviewTheme;
  day: string;
  onComplete: (day: string, minutes: number) => void;
}) {
  // The sample opens partway through a session. Only count the time
  // someone actually starts here towards the weekly focus chart.
  const [session, setSession] = useState(() => sessionFor(focus, 18));
  const { mode, minutes, remaining, deadline } = session;
  const running = deadline !== null;
  const seconds = Math.ceil(remaining / 1000);
  const lit = Math.round((remaining / (mode.minutes * minute)) * ticks.length);

  const update = useCallback(
    (pause: boolean) => {
      if (deadline === null) return;
      const left = Math.max(0, deadline - Date.now());
      if (!left && mode === focus && session.startedOn)
        onComplete(session.startedOn, minutes);
      setSession({
        ...session,
        remaining: left,
        deadline: pause || !left ? null : deadline,
      });
    },
    [session, deadline, minutes, mode, onComplete],
  );

  useEffect(() => {
    if (deadline === null) return;
    // Wake at the next displayed second. A throttled tab catches up in one tick.
    const next = deadline - (seconds - 1) * 1000;
    const timeout = window.setTimeout(
      () => update(false),
      Math.max(0, next - Date.now()),
    );
    return () => window.clearTimeout(timeout);
  }, [deadline, seconds, update]);

  function toggle() {
    if (running) {
      update(true);
      return;
    }
    const next = remaining ? session : sessionFor(mode);
    setSession({
      ...next,
      startedOn: next.startedOn ?? day,
      deadline: Date.now() + next.remaining,
    });
  }

  return (
    <Card
      className="docs-focus-dial"
      data-variant={theme}
      data-mode={mode.value}
      data-running={running || undefined}
    >
      <SegmentedControl
        className="docs-focus-modes"
        rootProps={{ 'aria-label': 'Timer mode' }}
        items={modes}
        value={mode.value}
        onValueChange={(value) => {
          const selected = modes.find((item) => item.value === value);
          if (selected && selected !== mode) setSession(sessionFor(selected));
        }}
      />
      <div className="docs-focus-clock">
        <svg
          className="docs-focus-ticks"
          viewBox="0 0 240 240"
          aria-hidden="true"
        >
          {ticks.map(({ path, rotation }, index) => (
            <path
              key={rotation}
              transform={rotation}
              d={path}
              data-lit={index < lit || undefined}
            />
          ))}
        </svg>
        <div className="docs-focus-readout">
          <Text
            as="span"
            role="timer"
            aria-label="Time remaining"
            size="5xl/bold"
            className="docs-focus-time"
          >
            {twoDigits(Math.floor(seconds / 60))}:{twoDigits(seconds % 60)}
          </Text>
          <Text
            as="span"
            role="status"
            size="sm"
            emphasis="muted"
            className="docs-focus-caption"
          >
            {!remaining
              ? `${mode.label} complete`
              : mode === focus
                ? 'Design system'
                : mode.label}
          </Text>
        </div>
      </div>
      <div className="docs-focus-actions">
        <Button variant={theme} size="lg" onClick={toggle}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path
              d={running ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 3l15 9-15 9z'}
            />
          </svg>
          {running
            ? 'Pause'
            : remaining > 0 && remaining < minutes * minute
              ? 'Resume'
              : 'Start'}
        </Button>
        <Button
          appearance="ghost"
          size="lg"
          iconOnly
          aria-label="Reset timer"
          title="Reset timer"
          onClick={() => setSession(sessionFor(mode))}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10a9 9 0 1 1 2.5 8.2M3 4v6h6" />
          </svg>
        </Button>
      </div>
    </Card>
  );
}
