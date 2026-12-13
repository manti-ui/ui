import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { Story, StoryDefault } from '@ladle/react';

import { Button } from '../components/Button/Button.js';
import { Card } from '../components/Card/Card.js';
import { Heading } from '../components/Heading/Heading.js';
import { Text } from '../components/Text/Text.js';

/**
 * What `@manti-ui/styles/index.css` does to markup that is not a Manti part:
 * nothing. The left column is the application's own `<canvas>`, `<img>`,
 * `<svg>`, `<h1>`, `<a>` and `<button>`; the reset stops at
 * `:where([data-scope], [data-scope] *)`, so each keeps its browser defaults.
 * The right column renders the same elements inside a Manti Card, where the
 * reset still applies, beside Manti's own Heading, Text and Button. Each
 * element prints the computed values of the properties the reset sets.
 *
 * `meta.mantiApp: false` keeps `.manti-app` off the story's <body>, so this is
 * a page that imports Manti's CSS and has not opted into its page defaults.
 * The raw `<h1>` is deliberate here: it is the host markup under test.
 */
export default {
  title: 'Foundations/Host markup',
  meta: { layout: 'padded', mantiApp: false },
} satisfies StoryDefault;

const columns: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(20rem, 1fr))',
  gap: 'var(--manti-space-6)',
  alignItems: 'start',
};

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--manti-space-4)',
};

const specimen: CSSProperties = {
  display: 'grid',
  gap: 'var(--manti-space-1)',
  paddingBlock: 'var(--manti-space-2)',
  borderBlockEnd: '1px solid var(--manti-border)',
};

const readout: CSSProperties = {
  fontFamily: 'var(--manti-font-mono)',
};

/** The properties `reset.css` sets, read back per element. */
const RESET_PROPERTIES = [
  'box-sizing',
  'margin-block-start',
  'display',
  'max-width',
  'font-size',
  'font-weight',
  'color',
  'text-decoration-line',
  'background-color',
  'border-top-width',
] as const;

const IMAGE_SRC = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="24"><rect width="48" height="24" rx="4" fill="gray"/></svg>',
)}`;

/** Wraps one element and prints its computed reset properties underneath. */
function Specimen({ label, children }: { label: string; children: ReactNode }) {
  const holder = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState('');

  useEffect(() => {
    // Read on the next frame: the global provider sets the <body> class in
    // its own effect, which runs after this one.
    const frame = requestAnimationFrame(() => {
      const element = holder.current?.firstElementChild;
      if (!element) return;
      const style = getComputedStyle(element);
      setValues(
        RESET_PROPERTIES.map(
          (property) => `${property}: ${style.getPropertyValue(property)}`,
        ).join(' · '),
      );
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div style={specimen} data-specimen={label}>
      <Text as="span" size="sm/semibold">
        {label}
      </Text>
      <div ref={holder}>{children}</div>
      <Text as="span" size="xs" emphasis="muted" style={readout}>
        {values}
      </Text>
    </div>
  );
}

/** A canvas that paints one token-colored mark, so its box is visible. */
function Swatch() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    const context = node?.getContext('2d');
    if (!node || !context) return;
    context.fillStyle = getComputedStyle(node).color;
    context.fillRect(0, 0, node.width, node.height);
  }, []);

  return <canvas ref={canvas} width={96} height={24} />;
}

function HostElements() {
  return (
    <>
      <Specimen label="<canvas>">
        <Swatch />
      </Specimen>
      <Specimen label="<img>">
        <img src={IMAGE_SRC} alt="A gray placeholder tile" />
      </Specimen>
      <Specimen label="<svg>">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="currentColor" />
        </svg>
      </Specimen>
      <Specimen label="<h1>">
        <h1>Host heading</h1>
      </Specimen>
      <Specimen label="<a>">
        <a href="#host-markup">Host link</a>
      </Specimen>
      <Specimen label="<button>">
        <button type="button">Host button</button>
      </Specimen>
    </>
  );
}

export const OutsideAndInsideParts: Story = () => (
  <div style={columns}>
    <div style={stack}>
      <Heading level={2} size="lg">
        Application markup
      </Heading>
      <Text size="sm" emphasis="muted">
        No <code>data-scope</code> ancestor, so browser defaults.
      </Text>
      <HostElements />
    </div>
    <div style={stack}>
      <Heading level={2} size="lg">
        Inside a Manti part
      </Heading>
      <Text size="sm" emphasis="muted">
        The same elements inside a Card body get Manti&apos;s reset, beside
        Manti&apos;s own parts.
      </Text>
      <Card>
        <Card.Body>
          <HostElements />
          <div style={stack}>
            <Heading level={3}>Manti Heading</Heading>
            <Text>Manti Text</Text>
            <div style={{ display: 'flex', gap: 'var(--manti-space-2)' }}>
              <Button variant="primary">Manti Button</Button>
              <Button as="a" variant="link" href="#host-markup">
                Manti link
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  </div>
);
OutsideAndInsideParts.storyName = 'Outside and inside parts';
