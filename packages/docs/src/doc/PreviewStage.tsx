import { useState, type ReactNode } from 'react';
import { Heading, SegmentedControl } from '@manti-ui/react';

import { STUDIO_URL } from '../data/navigation.js';
import { FocusSession } from './FocusSession.js';
import type { PreviewTheme } from './LandingHero.js';
import { LinkButton } from './LinkButton.js';

const views = [
  { value: 'sessions', label: 'Sessions' },
  { value: 'workspace', label: 'Workspace' },
];

// Two edges of a folded ribbon, in the SVG's own coordinates. Interpolating
// the handles keeps each strand continuous as the edges cross.
const strands = Array.from({ length: 41 }, (_, i) => {
  const t = i / 40;
  return [
    'M -80',
    90 + t * 375,
    'C 250',
    420 + t * 310,
    470 + t * 95,
    135 + t * 190,
    735 + t * 115,
    355 - t * 262,
    'S',
    1150 + t * 45,
    882 - t * 420,
    1680,
    96 + t * 113,
  ].join(' ');
});

function Ribbon({ theme }: { theme: PreviewTheme }) {
  return (
    <svg
      className="docs-preview-ribbon"
      data-variant={theme}
      viewBox="0 0 1600 640"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <g className="docs-ribbon-fold">
        <g className="docs-ribbon-threads">
          {strands.map((path) => (
            <path key={path} d={path} pathLength="1" />
          ))}
        </g>
        <path className="docs-ribbon-trace" d={strands[0]} pathLength="1" />
        <path
          className="docs-ribbon-trace"
          d={strands[strands.length - 1]}
          pathLength="1"
        />
      </g>
    </svg>
  );
}

export function PreviewStage({
  theme,
  children,
}: {
  theme: PreviewTheme;
  children: ReactNode;
}) {
  const [view, setView] = useState('sessions');
  const [quiet, setQuiet] = useState(false);
  return (
    <section
      className="docs-landing-preview"
      aria-labelledby="preview-title"
      data-view={view}
      data-quiet={quiet || undefined}
    >
      <div className="docs-preview-header">
        <Heading level={2} id="preview-title">
          Components in action.
        </Heading>
        <div className="docs-preview-actions">
          <SegmentedControl
            className="docs-preview-views"
            rootProps={{ 'aria-label': 'Component preview' }}
            items={views}
            value={view}
            onValueChange={setView}
            variant="secondary"
          />
          <LinkButton
            to={STUDIO_URL}
            appearance="ghost"
            variant="secondary"
            external
          >
            <span>
              <span className="docs-studio-prefix">Open Theme </span>Studio
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 4h6v6m0-6L10 14m0-9H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5" />
            </svg>
          </LinkButton>
        </div>
      </div>
      <div className="docs-preview-stage">
        <Ribbon theme={theme} />
        <div className="docs-preview-scene" hidden={view !== 'sessions'}>
          <FocusSession theme={theme} quiet={quiet} onQuietChange={setQuiet} />
        </div>
        <div className="docs-preview-scene" hidden={view !== 'workspace'}>
          <div className="docs-preview-workspace">{children}</div>
        </div>
      </div>
    </section>
  );
}
