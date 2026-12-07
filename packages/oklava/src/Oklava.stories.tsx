import { useEffect } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Heading,
  Input,
  Progress,
  Select,
  Switch,
  Text,
} from '@manti-ui/react';
import violetPreset from '@manti-ui/styles/themes/violet.css?inline';

import { Oklava } from './Oklava.js';
import type { OklavaProps } from './Oklava.js';
import { DEFAULT_THEME } from './theme/config.js';
import { setTheme } from './theme/store.js';

/**
 * The devtools panel, over a page of ordinary Manti components.
 *
 * Everything below the panel is a normal app surface, which is the point: open
 * the panel, move a knob, and the surface re-skins because the override lands on
 * `:root`, not on anything the panel owns.
 */
function OklavaPage(args: OklavaProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--manti-space-5)',
        boxSizing: 'border-box',
        padding: 'var(--manti-space-6)',
        minHeight: '100vh',
      }}
    >
      <Heading level={1} size="2xl">
        A page to theme
      </Heading>
      <Text emphasis="muted">
        Open the panel and move any knob. Nothing on this page knows Oklava
        exists.
      </Text>

      <div
        style={{
          display: 'flex',
          gap: 'var(--manti-space-3)',
          flexWrap: 'wrap',
        }}
      >
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="tertiary">Tertiary</Button>
        <Button variant="success">Success</Button>
        <Button variant="danger">Danger</Button>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 'var(--manti-space-3)',
          flexWrap: 'wrap',
        }}
      >
        <Badge variant="primary">Primary</Badge>
        <Badge variant="info">Info</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="danger">Danger</Badge>
      </div>

      <Card style={{ maxWidth: '32rem' }}>
        <Card.Header>
          <Card.Title>Settings</Card.Title>
          <Card.Description>
            Ordinary form controls, reading ordinary tokens.
          </Card.Description>
        </Card.Header>
        <Card.Body
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--manti-space-4)',
          }}
        >
          <Input label="Workspace name" defaultValue="Manti" />
          <Select
            label="Region"
            items={[
              { value: 'eu', label: 'Europe' },
              { value: 'us', label: 'North America' },
            ]}
            defaultValue={['eu']}
          />
          <Checkbox defaultChecked>Email me about releases</Checkbox>
          <Switch>Public workspace</Switch>
          <Progress value={62} label="Storage used" />
        </Card.Body>
      </Card>

      <Oklava {...args} storageKey={false} />
    </div>
  );
}

/**
 * `storageKey` stays pinned to `false` in `OklavaPage` and has no control, so
 * a story never persists its theme into the browser.
 */
export default {
  title: 'Devtools/Oklava',
  args: { defaultOpen: true },
  meta: { layout: 'fullscreen' },
} satisfies StoryDefault<OklavaProps>;

export const Playground: Story<OklavaProps> = (args) => (
  <OklavaPage {...args} />
);

/** Closed on load, which is how a real app renders it. */
export const Launcher: Story<OklavaProps> = (args) => <OklavaPage {...args} />;
Launcher.args = { defaultOpen: false };

/** Without the Google Fonts catalogue: the five built-in stacks alone. */
export const BuiltInFontsOnly: Story<OklavaProps> = (args) => (
  <OklavaPage {...args} />
);
BuiltInFontsOnly.args = { googleFonts: false };

/**
 * The panel with `violet` picked for the primary and `mauve` for the neutral,
 * on top of the default Manti preset. The CSS it writes is the Violet preset's
 * own declarations, so this page should read exactly like
 * {@link ShippedVioletPreset}.
 */
export const VioletOnMauve: Story<OklavaProps> = (args) => {
  useEffect(() => {
    setTheme({
      ...DEFAULT_THEME,
      colors: { primary: 'violet' },
      neutral: 'mauve',
    });
    return () => setTheme(DEFAULT_THEME);
  }, []);
  return <OklavaPage {...args} />;
};

/**
 * The same page under the shipped Violet preset stylesheet
 * (`@manti-ui/styles/themes/violet.css`), with Oklava left untouched: the
 * reference {@link VioletOnMauve} is compared against.
 */
export const ShippedVioletPreset: Story<OklavaProps> = (args) => (
  <OklavaPage {...args} />
);
ShippedVioletPreset.args = { defaultOpen: false };
ShippedVioletPreset.decorators = [
  (Story) => (
    <>
      <style>{violetPreset}</style>
      <Story />
    </>
  ),
];
