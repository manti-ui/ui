import type { Story, StoryDefault } from '@ladle/react';
import { useRef } from 'react';

import { Splitter } from './Splitter.js';
import type { SplitterProps } from './Splitter.js';
import { Button } from '../Button/Button.js';
import { Text } from '../Text/Text.js';

const pane = (label: string) => (
  <div
    style={{
      display: 'grid',
      placeItems: 'center',
      height: 200,
      color: 'var(--manti-text-muted)',
    }}
  >
    {label}
  </div>
);

export default {
  title: 'Components/Splitter',
  args: {
    orientation: 'horizontal',
    panels: [
      { id: 'a', content: pane('Sidebar') },
      { id: 'b', content: pane('Main') },
    ],
    defaultSize: [30, 70],
  },
  argTypes: {
    orientation: {
      control: { type: 'inline-radio' },
      options: ['horizontal', 'vertical'],
    },
  },
  meta: { layout: 'padded' },
} satisfies StoryDefault<SplitterProps>;

export const Playground: Story<SplitterProps> = (args) => (
  <Splitter {...args} />
);

export const ThreePanels: Story<SplitterProps> = (args) => (
  <Splitter {...args} />
);
ThreePanels.args = {
  panels: [
    { id: 'a', content: pane('Left') },
    { id: 'b', content: pane('Center') },
    { id: 'c', content: pane('Right') },
  ],
  defaultSize: [25, 50, 25],
};

const triggerLabels: Record<string, string> = {
  'a:b': 'Resize Left and Center panels',
  'b:c': 'Resize Center and Right panels',
};

/**
 * Dividers use `tabIndex: -1` so Tab skips past the splitter at rest, while
 * each divider remains draggable and focusable from code (for keyboard resize
 * modes).
 */
export const ProgrammaticFocus: Story<SplitterProps> = (args) => {
  const triggerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--manti-space-3)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 'var(--manti-space-2)',
        }}
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={() => triggerRefs.current['a:b']?.focus()}
        >
          Focus Left / Center divider
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => triggerRefs.current['b:c']?.focus()}
        >
          Focus Center / Right divider
        </Button>
        <Text size="sm" emphasis="muted">
          Tab skips the dividers; focus one above, then use the arrow keys to
          resize.
        </Text>
      </div>
      <Splitter
        {...args}
        getTriggerProps={(id) => ({
          tabIndex: -1,
          'aria-label': triggerLabels[id],
          ref: (el) => {
            triggerRefs.current[id] = el;
          },
        })}
      />
      <div>
        <Button variant="tertiary" size="sm">
          Next focusable control
        </Button>
      </div>
    </div>
  );
};
ProgrammaticFocus.args = {
  panels: [
    { id: 'a', content: pane('Left') },
    { id: 'b', content: pane('Center') },
    { id: 'c', content: pane('Right') },
  ],
  defaultSize: [25, 50, 25],
};
