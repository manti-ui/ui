import { fontSize, fontWeight } from '@manti-ui/tokens';
import type { Story, StoryDefault } from '@ladle/react';

import { Heading } from '../components/Heading/Heading.js';
import { Text } from '../components/Text/Text.js';

export default {
  title: 'Foundations/Typography',
  meta: { layout: 'fullscreen' },
} satisfies StoryDefault;

const page = {
  padding: '2.5rem',
  display: 'grid',
  gap: '2.5rem',
  fontFamily: 'var(--manti-font-sans)',
  color: 'var(--manti-text)',
  background: 'var(--manti-bg)',
} as const;

export const Scale: Story = () => (
  <div style={page}>
    <div>
      <Heading
        level={1}
        size="3xl/regular"
        style={{ letterSpacing: 'var(--manti-tracking-tighter)' }}
      >
        Type scale
      </Heading>
      <Text emphasis="muted">
        A calm, readable scale in Inter. Sizes are exposed as{' '}
        <code>--manti-text-*</code> tokens.
      </Text>
    </div>
    <div style={{ display: 'grid', gap: '0.5rem' }}>
      {Object.entries(fontSize).map(([name, value]) => (
        <div
          key={name}
          style={{ display: 'flex', alignItems: 'baseline', gap: '1.5rem' }}
        >
          <span
            style={{
              width: 48,
              fontSize: 12,
              color: 'var(--manti-text-subtle)',
            }}
          >
            {name}
          </span>
          <span
            style={{
              fontSize: value,
              letterSpacing: 'var(--manti-tracking-tighter)',
            }}
          >
            Mantı keeps it smooth
          </span>
        </div>
      ))}
    </div>
    <div>
      <Heading
        level={2}
        size="xl/regular"
        style={{ marginBottom: 'var(--manti-space-4)' }}
      >
        Weights
      </Heading>
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        {Object.entries(fontWeight).map(([name, value]) => (
          <span key={name} style={{ fontSize: 20, fontWeight: Number(value) }}>
            {name}
          </span>
        ))}
      </div>
    </div>
  </div>
);
