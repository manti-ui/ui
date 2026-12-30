import { useState, type Ref } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Badge, Button, Dialog } from '@manti-ui/react';

import {
  GITHUB_URL,
  LATEST_CHANGELOG_SLUG,
  MANTI_VERSION,
  STUDIO_URL,
  primaryNav,
} from '../data/navigation.js';
import type { PreviewTheme } from '../doc/LandingHero.js';
import { useSearch } from '../search/SearchProvider.js';
import { useTheme } from '../theme/useTheme.js';
import { GithubStars } from './GithubStars.js';
import {
  ExternalIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from './icons.js';
import { SidebarNav } from './Sidebar.js';

interface TopNavProps {
  accent?: PreviewTheme;
  ref?: Ref<HTMLElement>;
}

export function TopNav({ accent, ref }: TopNavProps) {
  const { theme, setTheme } = useTheme();
  const { setOpen } = useSearch();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      ref={ref}
      className={accent ? 'docs-nav docs-landing-nav' : 'docs-nav'}
      data-variant={accent}
    >
      <Link to="/" className="docs-brand" aria-label="Mantı UI home">
        <img
          src="/manti-white.svg"
          alt="Mantı UI logo"
          width="40"
          height="40"
        />
        <span>Mantı UI</span>
      </Link>

      <Link
        to={LATEST_CHANGELOG_SLUG}
        className="docs-version"
        aria-label={`Version ${MANTI_VERSION} — what's new`}
      >
        <Badge
          variant={accent ?? 'primary'}
          size="sm"
          appearance={accent ? 'soft' : 'solid'}
          dot={!!accent}
        >
          v{MANTI_VERSION}
        </Badge>
      </Link>

      <nav className="docs-nav-primary" aria-label="Primary">
        {accent && <span className="docs-nav-cursor" aria-hidden="true" />}
        {primaryNav.map((item) => (
          <NavLink key={item.slug} to={item.slug} className="docs-nav-link">
            {item.title}
          </NavLink>
        ))}
      </nav>

      <span className="docs-nav-spacer" />

      <div className="docs-nav-actions" data-variant={accent && 'secondary'}>
        <Button
          className="docs-nav-search"
          variant={accent ?? 'secondary'}
          appearance="soft"
          aria-label="Search"
          size="sm"
          leadingIcon={SearchIcon}
          aria-keyshortcuts="Meta+K Control+K"
          onClick={() => setOpen(true)}
        >
          <span className="docs-nav-search-label">Search</span>
          <kbd className="docs-search-shortcut" aria-label="Command K">
            <span aria-hidden="true">⌘</span>
            <span aria-hidden="true">K</span>
          </kbd>
        </Button>
        {/* The Theme Studio is a separate app on its own subdomain, so this is
            a real anchor. Handing it to the router would resolve it as a docs
            route and 404. */}
        <Button
          as="a"
          href={STUDIO_URL}
          target="_blank"
          rel="noreferrer"
          variant={accent ?? 'tertiary'}
          appearance="ghost"
          size="sm"
          trailingIcon={ExternalIcon}
          className="docs-nav-outbound"
        >
          Studio
        </Button>
        <GithubStars accent={accent} />
        <Button
          iconOnly
          variant={accent ?? 'tertiary'}
          appearance="ghost"
          className="docs-nav-scheme"
          aria-label="Toggle dark theme"
          aria-pressed={theme === 'dark'}
          size="sm"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? MoonIcon : SunIcon}
        </Button>
        <Button
          className="docs-nav-menu-button"
          variant={accent ?? 'tertiary'}
          appearance="ghost"
          size="sm"
          iconOnly
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          onClick={() => setMenuOpen(true)}
        >
          {MenuIcon}
        </Button>
      </div>

      {accent && <span className="docs-nav-progress" aria-hidden="true" />}

      <Dialog open={menuOpen} onOpenChange={setMenuOpen} title="Menu" size="sm">
        <div className="docs-nav-menu-tools">
          {[
            { label: 'Studio', href: STUDIO_URL },
            { label: 'GitHub', href: GITHUB_URL },
          ].map(({ label, href }) => (
            <Button
              key={href}
              as="a"
              href={href}
              target="_blank"
              rel="noreferrer"
              variant={accent ?? 'primary'}
              appearance="soft"
              trailingIcon={ExternalIcon}
            >
              {label}
            </Button>
          ))}
        </div>
        <SidebarNav accent={accent} onNavigate={() => setMenuOpen(false)} />
      </Dialog>
    </header>
  );
}
