import { useEffect, useState } from 'react';
import { Button, Heading, Switch, Text } from '@manti-ui/react';
import type { MantiBuiltinVariant } from '@manti-ui/tokens';

import { LinkButton } from './LinkButton.js';
import { SwitchShowcase } from './SwitchShowcase.js';

export type PreviewTheme = Extract<
  MantiBuiltinVariant,
  'primary' | 'info' | 'success'
>;

const themeOptions: Array<{ value: PreviewTheme; label: string }> = [
  { value: 'primary', label: 'Ember' },
  { value: 'info', label: 'Lake' },
  { value: 'success', label: 'Moss' },
];

interface ThemeProps {
  theme: PreviewTheme;
  onThemeChange: (theme: PreviewTheme) => void;
}

export function ThemePicker({ theme, onThemeChange }: ThemeProps) {
  return (
    <fieldset className="docs-theme-control">
      <Text as="legend" size="xs/semibold" emphasis="subtle">
        Theme
      </Text>
      <div className="docs-theme-options">
        {themeOptions.map((option) => (
          <Button
            key={option.value}
            appearance="ghost"
            size="sm"
            variant={option.value}
            className="docs-theme-option"
            aria-pressed={theme === option.value}
            onClick={() => onThemeChange(option.value)}
          >
            <span className="docs-theme-swatch" aria-hidden="true" />
            {option.label}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

const installCommand = 'npm i @manti-ui/react @manti-ui/styles';

function InstallCommand() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timeout = window.setTimeout(() => setStatus('idle'), 2500);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(installCommand);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="docs-hero-install">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="m4 6 6 6-6 6m9 0h7"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        />
      </svg>
      <code>{installCommand}</code>
      <Button
        appearance="ghost"
        size="sm"
        iconOnly
        aria-label="Copy install command"
        onClick={copy}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {status === 'copied' ? (
            <path d="m4 12 5 5 11-11" />
          ) : (
            <>
              <rect x="8" y="8" width="13" height="13" rx="2" />
              <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />
            </>
          )}
        </svg>
      </Button>
      <Text as="span" size="sm" role="status" className="docs-install-feedback">
        {status === 'copied' && 'Copied'}
        {status === 'error' && 'Select the command to copy it manually.'}
      </Text>
    </div>
  );
}

export function LandingHero({ theme, onThemeChange }: ThemeProps) {
  const [showLayers, setShowLayers] = useState(true);

  return (
    <section className="docs-landing-hero" aria-labelledby="landing-title">
      <div className="docs-hero-main">
        <div className="docs-landing-hero-copy">
          <Heading level={1} id="landing-title">
            <span className="docs-hero-line">
              <span>Calm</span>
            </span>{' '}
            <span className="docs-hero-line">
              <span>components,</span>
            </span>{' '}
            <span className="docs-hero-line">
              <span>built to adapt.</span>
            </span>
          </Heading>
          <Text emphasis="muted" size="lg">
            53 accessible React components powered by Zag.js.{' '}
            <span>Make them your own with CSS design tokens.</span>
          </Text>
          <div className="docs-landing-actions">
            <LinkButton to="/getting-started" variant={theme} size="lg">
              Get started
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 12h16m-7-7 7 7-7 7"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </LinkButton>
            <LinkButton to="/components" variant="secondary" size="lg">
              Explore components
            </LinkButton>
          </div>
        </div>
        <SwitchShowcase theme={theme} expanded={showLayers} />
      </div>
      <div className="docs-hero-tools">
        <InstallCommand />
        <ThemePicker theme={theme} onThemeChange={onThemeChange} />
        <div className="docs-hero-layers" data-variant={theme}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5" />
          </svg>
          <Switch checked={showLayers} onCheckedChange={setShowLayers}>
            Show layers
          </Switch>
        </div>
      </div>
    </section>
  );
}
