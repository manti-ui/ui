import { Badge, Text } from '@manti-ui/react';
import { Link } from 'react-router-dom';

import {
  GITHUB_URL,
  LATEST_CHANGELOG_SLUG,
  MANTI_VERSION,
  primaryNav,
  STUDIO_URL,
} from '../data/navigation.js';
import { ExternalIcon } from '../shell/icons.js';
import type { PreviewTheme } from './LandingHero.js';

const docs = primaryNav.filter(({ slug }) => !slug.startsWith('/changelog'));
const project = [
  { href: STUDIO_URL, title: 'Theme Studio' },
  { href: GITHUB_URL, title: 'GitHub' },
  { href: 'https://www.npmjs.com/org/manti-ui', title: 'npm' },
  { href: GITHUB_URL + '/blob/main/LICENSE', title: 'MIT License' },
];

function BackToTop() {
  return (
    <a
      className="docs-footer-top"
      href="#main-content"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        const main = document.getElementById('main-content');
        if (!main) return;
        event.preventDefault();
        main.focus({ preventScroll: true });
        main.scrollIntoView({
          behavior: main.querySelector('[data-animated]')
            ? 'smooth'
            : 'instant',
        });
      }}
    >
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <g className="docs-footer-ticks">
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={i % 5 === 0 ? 'M60 2v9' : 'M60 2v4'}
              transform={'rotate(' + i * 6 + ' 60 60)'}
            />
          ))}
        </g>
        <circle className="docs-footer-track" cx="60" cy="60" r="44" />
        <circle
          className="docs-footer-progress"
          cx="60"
          cy="60"
          r="44"
          pathLength="1"
          transform="rotate(-90 60 60)"
        />
        <path className="docs-footer-arrow" d="M60 81V39M41 58l19-19 19 19" />
      </svg>
      <Text as="span" size="xs/medium">
        Back to top
      </Text>
    </a>
  );
}

export function LandingFooter({ theme }: { theme: PreviewTheme }) {
  return (
    <footer className="docs-landing-footer" data-variant={theme}>
      <div className="docs-footer-inner">
        <div className="docs-footer-directory">
          <div className="docs-footer-intro">
            <Text size="2xl/semibold">
              A framework-agnostic design system built on{' '}
              <a href="https://zagjs.com" target="_blank" rel="noreferrer">
                Zag.js
              </a>
              .
            </Text>
            <Link to={LATEST_CHANGELOG_SLUG} className="docs-footer-release">
              <Badge variant={theme} appearance="soft" dot>
                v{MANTI_VERSION}
              </Badge>
              <Text as="span" size="sm/medium">
                Changelog
              </Text>
            </Link>
          </div>
          <nav aria-label="Documentation">
            <Text
              as="span"
              textStyle="label"
              size="xs/semibold"
              emphasis="muted"
            >
              Explore
            </Text>
            {docs.map(({ slug, title }) => (
              <Link to={slug} key={slug}>
                <Text as="span" size="sm/medium">
                  {title}
                </Text>
              </Link>
            ))}
          </nav>
          <nav aria-label="Project">
            <Text
              as="span"
              textStyle="label"
              size="xs/semibold"
              emphasis="muted"
            >
              Project
            </Text>
            {project.map(({ href, title }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer">
                <Text as="span" size="sm/medium">
                  {title}
                </Text>
                {ExternalIcon}
              </a>
            ))}
          </nav>
        </div>
        <div className="docs-footer-signature">
          <div className="docs-footer-brand">
            <img src="/manti-white.svg" alt="" width="160" height="160" />
            <Text as="span" size="9xl/bold" className="docs-footer-name">
              <span>Mantı</span> <span>UI</span>
            </Text>
          </div>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
