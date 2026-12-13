import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import {
  radixInk,
  radixScales,
  type MantiRadixAccentScale,
  type MantiScaleStep,
} from '@manti-ui/tokens';
import type { Story, StoryDefault } from '@ladle/react';

import { Badge } from '../components/Badge/Badge.js';
import { Button } from '../components/Button/Button.js';
import { Card } from '../components/Card/Card.js';
import { Code } from '../components/Code/Code.js';
import { Heading } from '../components/Heading/Heading.js';
import { Input } from '../components/Input/Input.js';
import { Progress } from '../components/Progress/Progress.js';
import { Switch } from '../components/Switch/Switch.js';
import { Text } from '../components/Text/Text.js';

/**
 * Overriding `--manti-accent-1`…`--manti-accent-12` and `--manti-accent-ink` on
 * `:root` recolors every primary surface — Button, Badge, `Text variant="primary"`,
 * Progress, Switch, form-field focus rings, and text selection — without
 * touching `[data-variant='primary']` or `--manti-accent-fill`.
 */
const ACCENTS: Record<string, MantiRadixAccentScale | null> = {
  indigo: 'indigo',
  sky: 'sky',
  violet: 'violet',
  grass: 'grass',
  amber: 'amber',
  default: null,
};

type AccentChoice = keyof typeof ACCENTS;

const STEPS: readonly MantiScaleStep[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
];

interface AccentRampProps {
  accent: AccentChoice;
}

export default {
  title: 'Foundations/Accent ramp',
  args: { accent: 'indigo' },
  argTypes: {
    accent: {
      name: '--manti-accent-1…12',
      control: { type: 'select' },
      options: Object.keys(ACCENTS),
    },
  },
  meta: { layout: 'padded' },
} satisfies StoryDefault<AccentRampProps>;

function useAccentOverride(accent: AccentChoice) {
  useEffect(() => {
    const scaleName = ACCENTS[accent];
    if (!scaleName) return;
    const scale = radixScales[scaleName];
    const root = document.documentElement;
    for (const step of STEPS) {
      root.style.setProperty(
        `--manti-accent-${step}`,
        `light-dark(${scale.light[step]}, ${scale.dark[step]})`,
      );
    }
    root.style.setProperty(
      '--manti-accent-ink',
      `var(--manti-ink-${radixInk(scale.radix)})`,
    );
    return () => {
      for (const step of STEPS) {
        root.style.removeProperty(`--manti-accent-${step}`);
      }
      root.style.removeProperty('--manti-accent-ink');
    };
  }, [accent]);
}

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--manti-space-6)',
  maxWidth: '60ch',
};

const cluster: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--manti-space-3)',
};

const progressRow: CSSProperties = {
  display: 'grid',
  gap: 'var(--manti-space-4)',
};

function AccentShowcase({ accent }: AccentRampProps) {
  useAccentOverride(accent);
  const scaleName = ACCENTS[accent];
  const inkToken = scaleName
    ? `--manti-ink-${radixInk(radixScales[scaleName].radix)}`
    : '--manti-ink-light';

  return (
    <div style={stack}>
      <div style={{ display: 'grid', gap: 'var(--manti-space-2)' }}>
        <Heading level={1} size="2xl">
          Primary accent override
        </Heading>
        <Text emphasis="muted">
          Sets only <Code>--manti-accent-1</Code>…<Code>--manti-accent-12</Code>{' '}
          and <Code>--manti-accent-ink</Code> (<Code>{inkToken}</Code>) on{' '}
          <Code>:root</Code>. No <Code>[data-variant=&apos;primary&apos;]</Code>{' '}
          or <Code>--manti-accent-fill</Code> override is present.
        </Text>
      </div>

      <Card>
        <Card.Header>
          <Card.Title>
            {scaleName ? `Radix ${scaleName}` : 'Shipped default (tomato)'}
          </Card.Title>
          <Card.Description>
            Primary Button, Badge, Text, Progress, Switch, and focusable field.
          </Card.Description>
        </Card.Header>
        <Card.Body>
          <div style={stack}>
            <div style={cluster}>
              <Button variant="primary">Save changes</Button>
              <Button>Default button</Button>
              <Badge variant="primary" dot>
                Your turn
              </Badge>
              <Text as="span" variant="primary" size="sm/semibold">
                Your turn
              </Text>
            </div>

            <div style={progressRow}>
              <Progress value={64} label="Upload" showValue />
              <div style={cluster}>
                <Progress variant="circular" value={64} size="sm" showValue />
                <Switch defaultChecked>Notifications</Switch>
              </div>
            </div>

            <Input placeholder="Focus to inspect the primary focus ring…" />
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

/**
 * Overrides `--manti-accent-1`…`12` with Radix `indigo` and `--manti-accent-ink`
 * with `--manti-ink-light` on `:root`.
 */
export const RootOverride: Story<AccentRampProps> = (props) => (
  <AccentShowcase {...props} />
);
RootOverride.storyName = 'Root override (indigo)';

/**
 * Bright scale (`sky`) pairing `--manti-accent-ink` with `--manti-ink-dark`
 * per Radix's step 9 rule.
 */
export const DarkInkScale: Story<AccentRampProps> = (props) => (
  <AccentShowcase {...props} />
);
DarkInkScale.args = { accent: 'sky' };
DarkInkScale.storyName = 'Dark ink scale (sky)';
