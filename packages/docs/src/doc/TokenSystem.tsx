import { useState } from 'react';
import { Accordion, Heading, Text } from '@manti-ui/react';

import { ThemePicker, type PreviewTheme } from './LandingHero.js';
import { LinkButton } from './LinkButton.js';
import { TokenStack } from './TokenStack.js';

// The names are examples from the default palette. All colors in the
// illustration itself come from the active variant, including custom themes.
const scales = { primary: 'tomato', info: 'blue', success: 'green' };

export function TokenSystem({
  theme,
  onThemeChange,
}: {
  theme: PreviewTheme;
  onThemeChange: (theme: PreviewTheme) => void;
}) {
  const [open, setOpen] = useState(['component']);
  const tiers = [
    {
      value: 'primitive',
      label: 'Primitive',
      token: '--manti-' + scales[theme] + '-3',
      description:
        'Step 3 of the ' +
        scales[theme] +
        ' scale supplies a soft background color.',
    },
    {
      value: 'semantic',
      label: 'Semantic',
      token: '--variant-soft-bg',
      description: (
        <>
          At 60% opacity, this background color becomes{' '}
          <Text as="code" size="sm">
            --variant-fill
          </Text>
          .
        </>
      ),
    },
    {
      value: 'component',
      label: 'Component',
      token: '--manti-button-bg-hover',
      description: (
        <>
          The button below uses{' '}
          <Text as="code" size="sm">
            --variant-fill
          </Text>{' '}
          on hover.
        </>
      ),
    },
  ];

  return (
    <section
      className="docs-token-system"
      aria-labelledby="architecture-title"
      data-variant={theme}
      data-tier={open[0]}
    >
      <div className="docs-token-heading">
        <Text
          as="span"
          className="docs-landing-kicker"
          size="xs/semibold"
          textStyle="label"
          emphasis="subtle"
        >
          Design tokens
        </Text>
        <Heading level={2} id="architecture-title">
          <span>One color.</span> <span>Three tiers.</span>
        </Heading>
        <Text emphasis="muted" size="lg">
          Trace a color from the palette to a button’s hover state.
        </Text>
      </div>

      <div className="docs-token-figure">
        <div className="docs-token-art">
          <TokenStack />
        </div>
        <ThemePicker theme={theme} onThemeChange={onThemeChange} />
      </div>

      <div className="docs-token-details">
        <Accordion
          className="docs-token-tiers"
          value={open}
          onValueChange={setOpen}
          collapsible={false}
          items={tiers.map(({ value, label, token, description }, index) => ({
            value,
            title: (
              <>
                <img src={'/mantı-r' + (index + 1) + '.svg'} alt="" />
                <Text as="span" size="lg/semibold">
                  {label}
                </Text>
                <Text as="code" size="sm" emphasis="muted">
                  {token}
                </Text>
              </>
            ),
            content: <Text emphasis="muted">{description}</Text>,
          }))}
        />
        <LinkButton
          to="/foundations/tokens"
          variant={theme}
          appearance="outline"
          size="lg"
        >
          Explore tokens
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path d="M4 12H20M13 5L20 12L13 19" />
          </svg>
        </LinkButton>
      </div>
    </section>
  );
}
