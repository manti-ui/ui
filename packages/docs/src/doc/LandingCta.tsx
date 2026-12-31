import type { CSSProperties } from 'react';
import { Heading, Text } from '@manti-ui/react';

import type { PreviewTheme } from './LandingHero.js';
import { LinkButton } from './LinkButton.js';

// Each path carries several rows of dots at the same depth. The two edges
// fold in opposite directions, leaving a quiet space behind the links.
const bands = Array.from({ length: 12 }, (_, depth) => {
  const rows = Array.from({ length: 5 }, (_, row) => {
    const t = (depth * 5 + row) / 59;
    const bow = Math.sin(t * Math.PI);
    return [
      'M-130',
      410 - 330 * t,
      'C',
      110 - 60 * t,
      490 - 430 * t,
      132 + 40 * bow,
      4 + 455 * t,
      267 - 54 * t,
      228 + 222 * t,
      'S',
      182 + 210 * t,
      611 + 27 * t,
      401 + 28 * bow,
      736 + 167 * t,
      'S',
      727,
      704 + 195 * t,
      969,
      960,
    ]
      .map((value) => (typeof value === 'number' ? Math.round(value) : value))
      .join(' ');
  });
  return { depth: (depth + 1) / 12, path: rows.join(' ') };
});

function Wave({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      className="docs-cta-wave"
      data-side={side}
      viewBox="0 0 800 800"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
    >
      <g className="docs-cta-tide">
        {bands.map(({ depth, path }) => (
          <path
            key={depth}
            style={{ '--_depth': depth } as CSSProperties}
            d={path}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  );
}

export function LandingCta({ theme }: { theme: PreviewTheme }) {
  return (
    <section
      className="docs-landing-cta"
      data-variant={theme}
      aria-labelledby="cta-title"
    >
      <Wave side="left" />
      <Wave side="right" />
      <div className="docs-cta-content">
        <div className="docs-cta-mark" aria-hidden="true">
          <img src="/manti-white.svg" alt="" width="160" height="160" />
          <svg viewBox="0 0 180 120" fill="none" strokeLinecap="round">
            <path d="M49 41 34 30M42 53 18 49M46 66 32 73" />
            <path d="M131 41 146 30M138 53 162 49M134 66 148 73" />
          </svg>
        </div>
        <Heading level={2} id="cta-title">
          <span className="docs-cta-line">
            <span>Build something</span>
          </span>{' '}
          <span className="docs-cta-word">
            <span className="docs-cta-line">
              <span>
                calm<span className="docs-cta-period">.</span>
              </span>
            </span>
            <svg
              viewBox="0 0 320 36"
              fill="none"
              aria-hidden="true"
              strokeLinecap="round"
            >
              <path
                pathLength="1"
                d="M6 25C83 4 206 0 310 15Q316 16 306 17Q235 17 194 28"
              />
            </svg>
          </span>
        </Heading>
        <Text emphasis="muted" size="lg">
          Start with sensible defaults. Make them yours with CSS.
        </Text>
        <div className="docs-landing-actions">
          <LinkButton to="/getting-started" variant={theme} size="lg">
            Get started
            <svg
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              aria-hidden="true"
            >
              <path d="M4 12H20M13 5L20 12L13 19" />
            </svg>
          </LinkButton>
          <LinkButton
            to="/foundations/design-signature"
            variant="secondary"
            appearance="outline"
            size="lg"
          >
            Read the design story
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
