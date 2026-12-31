import { NavLink, useLocation } from 'react-router-dom';
import { Collapsible, ScrollArea, Text } from '@manti-ui/react';

import {
  LATEST_CHANGELOG_SLUG,
  MANTI_VERSION,
  navGroups,
} from '../data/navigation.js';
import type { PreviewTheme } from '../doc/LandingHero.js';

const CONTEXTUAL_GROUPS = new Map([
  ['/foundations', 'Foundations'],
  ['/changelog', 'Changelog'],
]);

function groupForPath(pathname: string): string | undefined {
  for (const [prefix, label] of CONTEXTUAL_GROUPS) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return label;
    }
  }
  return undefined;
}

function visibleGroups(pathname: string) {
  // The landing page uses this navigation only in its compact menu, where
  // Foundations and Changelog would otherwise disappear with the top links.
  if (pathname === '/') return navGroups;

  const contextualGroup = groupForPath(pathname);
  if (contextualGroup) {
    return navGroups.filter((group) => group.label === contextualGroup);
  }

  return navGroups.filter(
    (group) => !CONTEXTUAL_GROUPS.has(`/${group.label.toLowerCase()}`),
  );
}

/**
 * The grouped page list. Shared by the desktop sidebar and the mobile menu.
 * Each group is a Manti Collapsible so categories can be expanded/collapsed;
 * open by default, with the state persisting across in-app navigation (the
 * sidebar lives in the persistent layout shell).
 */
export function SidebarNav({
  onNavigate,
  accent = 'primary',
}: {
  onNavigate?: () => void;
  accent?: PreviewTheme;
}) {
  const { pathname } = useLocation();
  const groups = visibleGroups(pathname);
  // The compact header can hide the version badge on narrow screens.
  const showReleaseLink =
    onNavigate && !groups.some((group) => group.label === 'Changelog');

  return (
    <nav aria-label="Documentation" className="docs-sidebar-nav">
      {showReleaseLink && (
        <NavLink
          to={LATEST_CHANGELOG_SLUG}
          className="docs-side-link docs-menu-release"
          onClick={onNavigate}
        >
          <Text as="span" size="sm/medium">
            Changelog
          </Text>
          <span className="docs-side-badge" data-variant={accent}>
            v{MANTI_VERSION}
          </span>
        </NavLink>
      )}
      {groups.map((group) => (
        <Collapsible
          key={group.label}
          className="docs-nav-group"
          defaultOpen
          trigger={<span>{group.label}</span>}
        >
          <ul className="docs-nav-list">
            {group.items.map((item) => (
              <li key={item.slug}>
                <NavLink
                  to={item.slug}
                  end
                  className="docs-side-link"
                  onClick={onNavigate}
                >
                  {item.title}
                  {item.badge && (
                    <span className="docs-side-badge" data-variant={accent}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </Collapsible>
      ))}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="docs-sidebar">
      <ScrollArea className="docs-sidebar-scroll">
        <div className="docs-sidebar-inner">
          <SidebarNav />
        </div>
      </ScrollArea>
    </aside>
  );
}
