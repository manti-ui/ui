import type { CSSProperties } from 'react';
import { Button, Text } from '@manti-ui/react';
import type { ButtonAppearance } from '@manti-ui/react';

const appearances: readonly ButtonAppearance[] = [
  'solid',
  'soft',
  'outline',
  'ghost',
  'link',
];

const hues = ['primary', 'danger', 'ember'] as const;

const customEmberCss = `
[data-variant='ember'] {
  --variant-solid: var(--manti-orange-9);
  --variant-solid-hover: var(--manti-orange-10);
  --variant-solid-active: color-mix(
    in oklab,
    var(--manti-orange-10) 88%,
    var(--manti-text)
  );
  --variant-on-solid: var(--manti-text-on-accent);
  --variant-soft-bg: var(--manti-orange-3);
  --variant-soft-bg-hover: var(--manti-orange-4);
  --variant-soft-bg-active: var(--manti-orange-5);
  --variant-soft-text: var(--manti-orange-11);
  --variant-border: var(--manti-orange-7);
  --variant-text: var(--manti-orange-11);
  --variant-ring: var(--manti-orange-8);
}
`;

const stack: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--manti-space-3)',
  width: '100%',
};

const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--manti-space-2)',
};

export default function ButtonAppearances() {
  return (
    <div style={stack}>
      <style>{customEmberCss}</style>
      {hues.map((hue) => (
        <div key={hue} style={stack}>
          <Text size="xs" emphasis="muted">
            {hue === 'ember' ? 'ember (custom)' : hue}
          </Text>
          <div style={row}>
            {appearances.map((appearance) => (
              <Button
                key={`${hue}-${appearance}`}
                variant={hue}
                appearance={appearance}
              >
                {appearance}
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
