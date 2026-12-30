import { useLayoutEffect, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Progress,
  Switch,
  Tabs,
  Text,
  Tooltip,
} from '@manti-ui/react';
import type { MantiRadiusMode } from '@manti-ui/tokens';

import { MANTI_VERSION } from '../data/navigation.js';
import { TopNav } from '../shell/TopNav.js';
import {
  ReactIcon,
  SolidIcon,
  SvelteIcon,
  VueIcon,
} from './framework-icons.js';
import { LandingCta } from './LandingCta.js';
import { LandingFooter } from './LandingFooter.js';
import { LandingHero, ThemePicker, type PreviewTheme } from './LandingHero.js';
import { LandingStats } from './LandingStats.js';
import { PreviewStage } from './PreviewStage.js';
import { TokenSystem } from './TokenSystem.js';

const radiusOptions: Array<{ value: MantiRadiusMode; label: string }> = [
  { value: 'none', label: 'Square' },
  { value: 'sharp', label: 'Sharp' },
  { value: 'default', label: 'Default' },
  { value: 'round', label: 'Round' },
  { value: 'pill', label: 'Pill' },
];

const weeklyProgress = 72;
const progressLabel = 'Design system';

const teamMembers = [
  {
    username: 'tutkuofnight',
    avatar: 'https://avatars.githubusercontent.com/u/72797914?v=4',
    initials: 'TU',
  },
  {
    username: 'usirin',
    avatar: 'https://avatars.githubusercontent.com/u/1783869?v=4',
    initials: 'US',
  },
  {
    username: 'cansirin',
    avatar: 'https://avatars.githubusercontent.com/u/8138047?v=4',
    initials: 'CS',
  },
  {
    username: 'tuna4ll',
    avatar: 'https://avatars.githubusercontent.com/u/66411462?v=4',
    initials: 'TK',
  },
] as const;

function FrameworkSupport() {
  const upcoming = [
    { name: 'Vue', icon: VueIcon },
    { name: 'Svelte', icon: SvelteIcon },
    { name: 'Solid', icon: SolidIcon },
  ];

  return (
    <div className="docs-frameworks">
      <ul aria-label="Framework support">
        <li
          className="docs-framework-icon docs-framework-icon-react"
          data-variant="info"
        >
          <span aria-hidden="true">{ReactIcon}</span>
          <Text as="span" className="docs-visually-hidden">
            React — available now
          </Text>
        </li>
        {upcoming.map((framework) => (
          <li key={framework.name}>
            <Tooltip content="Coming soon" placement="bottom">
              <span
                className="docs-framework-icon docs-framework-icon-upcoming"
                role="img"
                aria-label={`${framework.name} — coming soon`}
                tabIndex={0}
              >
                {framework.icon}
              </span>
            </Tooltip>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductPreview({
  theme = 'primary',
  radius,
}: {
  theme?: PreviewTheme;
  radius?: MantiRadiusMode;
}) {
  const [tab, setTab] = useState('overview');
  const [draft, setDraft] = useState<string | null>(null);
  const [tasks, setTasks] = useState<string[]>([]);
  const taskButton = useRef<HTMLButtonElement>(null);

  function closeEditor() {
    setDraft(null);
    taskButton.current?.focus();
  }

  return (
    <div
      className="docs-product-preview"
      data-variant={theme}
      data-radius={radius}
    >
      <div className="docs-preview-toolbar">
        <span className="docs-preview-mark">
          <img src="/manti-white.svg" alt="" width="28" height="28" />
          <Text as="span" size="base/semibold">
            Fold
          </Text>
        </span>
        <Badge variant={theme} appearance="soft" dot>
          Live
        </Badge>
      </div>

      <div className="docs-preview-heading">
        <div>
          <Text
            as="span"
            className="docs-eyebrow"
            size="xs/semibold"
            emphasis="subtle"
            textStyle="label"
          >
            Workspace
          </Text>
          <Text as="strong" size="xl/bold">
            Good morning, Tutku.
          </Text>
        </div>
        <Button
          ref={taskButton}
          appearance="soft"
          size="sm"
          variant={theme}
          aria-expanded={draft !== null}
          onClick={() => (draft === null ? setDraft('') : closeEditor())}
        >
          New task
        </Button>
      </div>

      {draft !== null && (
        <form
          className="docs-preview-task"
          onSubmit={(event) => {
            event.preventDefault();
            const task = draft.trim();
            if (!task) return;
            setTasks((current) => [task, ...current]);
            setTab('activity');
            closeEditor();
          }}
        >
          <Input
            autoFocus
            aria-label="Task name"
            placeholder="Task name"
            size="sm"
            maxLength={60}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') closeEditor();
            }}
          />
          <Button
            type="submit"
            variant={theme}
            appearance="soft"
            size="sm"
            disabled={!draft.trim()}
          >
            Add task
          </Button>
          <Button
            type="button"
            appearance="ghost"
            size="sm"
            onClick={closeEditor}
          >
            Cancel
          </Button>
        </form>
      )}

      <Tabs
        value={tab}
        onValueChange={setTab}
        size="sm"
        variant="pill"
        items={[
          {
            value: 'overview',
            label: 'Overview',
            content: (
              <div className="docs-preview-content">
                <Card className="docs-preview-progress">
                  <Card.Body>
                    <Text
                      as="span"
                      className="docs-eyebrow"
                      size="xs/semibold"
                      emphasis="subtle"
                      textStyle="label"
                    >
                      Weekly focus
                    </Text>
                    <Progress
                      value={weeklyProgress}
                      rootProps={{ 'aria-label': progressLabel }}
                      label={
                        <>
                          {progressLabel}
                          {/* Keep the English demo consistent across server and browser locales. */}
                          <Text
                            as="span"
                            size="sm"
                            emphasis="muted"
                            aria-hidden="true"
                          >
                            {weeklyProgress}%
                          </Text>
                        </>
                      }
                      size="sm"
                    />
                  </Card.Body>
                </Card>
                <Card className="docs-preview-people">
                  <Card.Body>
                    <Text
                      as="span"
                      className="docs-eyebrow"
                      size="xs/semibold"
                      emphasis="subtle"
                      textStyle="label"
                    >
                      Team
                    </Text>
                    <div
                      className="docs-avatar-stack"
                      role="group"
                      aria-label="Four team members"
                    >
                      {teamMembers.map((member) => (
                        <Tooltip
                          key={member.username}
                          content={`@${member.username}`}
                          placement="top"
                          portalled
                        >
                          <a
                            className="docs-avatar-link"
                            href={`https://github.com/${member.username}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open @${member.username} on GitHub`}
                          >
                            <Avatar
                              src={member.avatar}
                              alt={`@${member.username}`}
                              size="sm"
                            >
                              {member.initials}
                            </Avatar>
                          </a>
                        </Tooltip>
                      ))}
                    </div>
                    <Text as="strong" size="base/bold" emphasis="muted">
                      4 online
                    </Text>
                  </Card.Body>
                </Card>
              </div>
            ),
          },
          {
            value: 'activity',
            label: 'Activity',
            content: (
              <div className="docs-preview-activity">
                {tasks.length > 0 && (
                  <ul aria-label="New tasks">
                    {tasks.map((task, index) => (
                      <Text as="li" key={tasks.length - index} size="sm">
                        {task}
                      </Text>
                    ))}
                  </ul>
                )}
                <Badge variant={theme} appearance="soft" dot>
                  Tokens published
                </Badge>
                <Text as="span" size="xs" emphasis="subtle">
                  Just now
                </Text>
              </div>
            ),
          },
        ]}
      />

      <div className="docs-preview-footer">
        <Text as="span" size="xs" emphasis="muted">
          <span className="docs-status-dot" aria-hidden="true" />
          All systems calm
        </Text>
        <Switch size="sm" defaultChecked>
          Focus mode
        </Switch>
      </div>
    </div>
  );
}

function PreviewCustomizer({
  theme,
  radius,
  onThemeChange,
  onRadiusChange,
}: {
  theme: PreviewTheme;
  radius: MantiRadiusMode;
  onThemeChange: (theme: PreviewTheme) => void;
  onRadiusChange: (radius: MantiRadiusMode) => void;
}) {
  return (
    <div
      className="docs-hero-customizer"
      role="group"
      aria-label="Customize the preview"
    >
      <div className="docs-hero-customizer-header">
        <Text
          as="span"
          className="docs-eyebrow"
          size="xs/semibold"
          emphasis="subtle"
          textStyle="label"
        >
          Adapt the preview
        </Text>
      </div>
      <div className="docs-hero-customizer-controls">
        <ThemePicker theme={theme} onThemeChange={onThemeChange} />

        <fieldset className="docs-theme-control">
          <Text
            as="legend"
            size="xs/semibold"
            emphasis="subtle"
            textStyle="label"
          >
            Radius
          </Text>
          <div className="docs-theme-options">
            {radiusOptions.map((option) => (
              <Button
                key={option.value}
                appearance="ghost"
                size="sm"
                className="docs-theme-option"
                aria-pressed={radius === option.value}
                onClick={() => onRadiusChange(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}

export function LandingPage() {
  const navigation = useRef<HTMLElement>(null);
  const landing = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<PreviewTheme>('primary');
  const [radius, setRadius] = useState<MantiRadiusMode>('default');

  useLayoutEffect(() => {
    const root = landing.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dispose: (() => void) | undefined;
    let active = true;

    // The route table is eager. Keep GSAP out of other pages and SSR.
    const enabled = () =>
      !reduced.matches &&
      root.closest('[data-motion]')?.getAttribute('data-motion') !== 'none';

    async function syncMotion() {
      if (!enabled()) {
        dispose?.();
        dispose = undefined;
        return;
      }
      if (dispose) return;
      try {
        const { animateLanding } = await import('./landingMotion.js');
        if (!active || !enabled() || dispose) return;
        const hero = root.querySelector('.docs-landing-hero')!;
        const atStart =
          !window.scrollY &&
          !root.contains(document.activeElement) &&
          !navigation.current?.contains(document.activeElement);
        const waiting = getComputedStyle(hero).opacity === '0';
        root.toggleAttribute('data-motion-ready', true);
        dispose = animateLanding(
          root,
          !atStart ? 'none' : waiting ? 'full' : 'light',
          navigation.current!,
        );
      } catch (error) {
        // The static page and its controls still work without the chunk.
        if (active) root.toggleAttribute('data-motion-ready', true);
        console.warn('Landing motion unavailable', error);
      }
    }

    const observer = new MutationObserver(syncMotion);
    for (let el: HTMLElement | null = root; el; el = el.parentElement) {
      observer.observe(el, {
        attributes: true,
        attributeFilter: ['data-motion'],
      });
    }
    reduced.addEventListener('change', syncMotion);
    void syncMotion();
    return () => {
      active = false;
      observer.disconnect();
      reduced.removeEventListener('change', syncMotion);
      dispose?.();
    };
  }, []);

  return (
    <>
      <TopNav ref={navigation} accent={theme} />
      <div ref={landing} className="docs-landing" data-variant="secondary">
        <main id="main-content" className="docs-main" tabIndex={-1}>
          <LandingHero theme={theme} onThemeChange={setTheme} />

          <PreviewStage theme={theme}>
            <ProductPreview theme={theme} radius={radius} />
            <div className="docs-preview-settings">
              <PreviewCustomizer
                theme={theme}
                radius={radius}
                onThemeChange={setTheme}
                onRadiusChange={setRadius}
              />
              <div className="docs-preview-links">
                <FrameworkSupport />
                <a
                  className="docs-npm-badge-link"
                  href="https://www.npmjs.com/org/manti-ui"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Badge variant={theme} appearance="soft" size="md" dot>
                    v{MANTI_VERSION} · View on npm
                  </Badge>
                </a>
              </div>
            </div>
          </PreviewStage>

          <LandingStats theme={theme} />

          <TokenSystem theme={theme} onThemeChange={setTheme} />

          <LandingCta theme={theme} />
        </main>
        <LandingFooter theme={theme} />
      </div>
    </>
  );
}
