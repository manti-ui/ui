import { Text } from '@manti-ui/react';
import { Link } from 'react-router-dom';

import type { PreviewTheme } from './LandingHero.js';

// The unit cube is drawn once. Project the lattice back to front so the
// opaque faces naturally cover the edges behind them.
const cubes = Array.from({ length: 27 }, (_, i) => {
  const x = (i % 3) - 1;
  const y = (Math.floor(i / 3) % 3) - 1;
  const z = Math.floor(i / 9) - 1;
  return { x: (x - y) * 23, y: (x + y) * 13 - z * 26, depth: x + y + z };
}).sort((a, b) => a.depth - b.depth);

function Lattice() {
  return (
    <>
      <defs>
        <g id="stat-cube" className="docs-stat-face">
          <path d="M0 -22 19 -11V11L0 22 -19 11V-11Z" />
          <path d="M-19 -11 0 0 19 -11 M0 0V22" />
          <path d="M4 -2V20 M8 -4V17 M12 -7V15 M16 -9V13" />
        </g>
      </defs>
      {cubes.map(({ x, y, depth }) => (
        <g
          key={[x, y, depth].join()}
          transform={'translate(' + x + ' ' + y + ')'}
        >
          <use href="#stat-cube" className="docs-stat-part" />
        </g>
      ))}
    </>
  );
}

function Lens() {
  return (
    <>
      {Array.from({ length: 19 }, (_, i) => (
        <ellipse
          key={i}
          className="docs-stat-part"
          rx={86 - i * 3}
          ry={45 + i}
          transform={'rotate(' + -i * 3 + ')'}
        />
      ))}
      <circle r="24" />
      <circle r="14" fill="currentColor" />
    </>
  );
}

function Layers() {
  return (
    <>
      <defs>
        <path
          id="stat-sheet"
          className="docs-stat-face"
          d="M-74 -4 -8 -38Q0 -42 8 -38L74 -4Q82 0 74 4L8 38Q0 42 -8 38L-74 4Q-82 0 -74 -4Z"
        />
      </defs>
      {[39, 13, -13, -39].map((y) => (
        <g key={y} transform={'translate(0 ' + y + ')'}>
          <g className="docs-stat-part">
            <use href="#stat-sheet" y="6" />
            <use href="#stat-sheet" y="3" />
            <use href="#stat-sheet" />
          </g>
        </g>
      ))}
    </>
  );
}

function Loop() {
  return (
    <>
      {Array.from({ length: 36 }, (_, i) => (
        <g key={i} transform={'rotate(' + i * 10 + ')'}>
          <ellipse
            className="docs-stat-part"
            cx="49"
            rx="38"
            ry="22"
            transform="rotate(42 49 0)"
          />
        </g>
      ))}
    </>
  );
}

const stats = [
  {
    value: '53',
    caption: 'Core components',
    to: '/components',
    Form: Lattice,
    effect: 'spread',
  },
  {
    value: 'AA',
    caption: 'WCAG 2.2 target',
    to: '/getting-started#faq-is-manti-ui-accessible',
    Form: Lens,
    effect: 'focus',
  },
  {
    value: '4',
    caption: 'Architecture layers',
    to: '/foundations/architecture',
    Form: Layers,
    effect: 'spread',
  },
  {
    value: '0',
    caption: 'Forks to customize',
    to: '/guides/plain-css',
    Form: Loop,
    effect: 'roll',
  },
];

export function LandingStats({ theme }: { theme: PreviewTheme }) {
  return (
    <section
      className="docs-stats"
      data-variant={theme}
      aria-label="Manti UI in numbers"
    >
      {stats.map(({ value, caption, to, Form, effect }) => (
        <Link key={to} className="docs-stat" to={to}>
          <svg
            className="docs-stat-art"
            data-effect={effect}
            viewBox="-100 -100 200 200"
            aria-hidden="true"
          >
            <Form />
          </svg>
          <span className="docs-stat-window">
            <Text className="docs-stat-value" as="strong" size="2xl/bold">
              {value}
            </Text>
          </span>
          <Text className="docs-stat-caption" as="span" emphasis="muted">
            {caption}
          </Text>
          <svg
            className="docs-stat-arrow"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M5 19 19 5 M5 5H19V19" />
          </svg>
        </Link>
      ))}
    </section>
  );
}
