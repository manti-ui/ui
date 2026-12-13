import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { CSSProperties } from 'react';
import type { Story, StoryDefault } from '@ladle/react';
import baseCss from '@manti-ui/styles/base.css?inline';
import buttonCss from '@manti-ui/styles/components/button.css?inline';
import datePickerCss from '@manti-ui/styles/components/date-picker.css?inline';
import selectCss from '@manti-ui/styles/components/select.css?inline';

import { Badge } from '../components/Badge/Badge.js';
import { Button } from '../components/Button/Button.js';
import { DatePicker } from '../components/DatePicker/DatePicker.js';
import { Heading } from '../components/Heading/Heading.js';
import { Select } from '../components/Select/Select.js';
import { Text } from '../components/Text/Text.js';

/**
 * Verifies that importing `@manti-ui/styles/base.css` plus a single component
 * entry (`components/button.css`, `components/select.css`, or
 * `components/date-picker.css`) produces the exact same computed styles as
 * importing `@manti-ui/styles/index.css`.
 *
 * Each `*Entry` story opts out of Ladle's global `index.css` via
 * `meta.mantiStyles: false` and mounts only `base.css` and its one component
 * stylesheet. `Comparison` renders each pair side by side in isolated
 * same-origin iframes and diffs computed styles across every rendered part.
 */
export default {
  title: 'Foundations/Per-component CSS',
  meta: { layout: 'padded' },
} satisfies StoryDefault;

const SELECT_ITEMS = [
  { value: 'design', label: 'Design systems' },
  { value: 'engineering', label: 'Frontend engineering' },
  { value: 'accessibility', label: 'Accessibility' },
  { value: 'typography', label: 'Typography' },
  { value: 'tokens', label: 'Design tokens' },
  { value: 'motion', label: 'Motion & micro-interactions' },
  { value: 'packaging', label: 'Packaging & tree-shaking' },
  { value: 'docs', label: 'Documentation' },
];

const COMPARED_PROPERTIES = [
  'display',
  'box-sizing',
  'min-height',
  'height',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'gap',
  'border-top-width',
  'border-top-color',
  'border-top-style',
  'border-top-left-radius',
  'background-color',
  'color',
  'font-family',
  'font-size',
  'font-weight',
  'line-height',
  'letter-spacing',
  'opacity',
  'cursor',
  'outline-width',
  'text-decoration-line',
] as const;

const specimenStack: CSSProperties = {
  display: 'grid',
  gap: 'var(--manti-space-4)',
  maxInlineSize: '22rem',
};

const buttonRow: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'var(--manti-space-2)',
};

const comparisonPage: CSSProperties = {
  display: 'grid',
  gap: 'var(--manti-space-6)',
};

const pairSection: CSSProperties = {
  display: 'grid',
  gap: 'var(--manti-space-3)',
  paddingBlockEnd: 'var(--manti-space-6)',
  borderBlockEnd: '1px solid var(--manti-border)',
};

const pairHeader: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--manti-space-3)',
};

const pairGrid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(22rem, 1fr))',
  gap: 'var(--manti-space-4)',
};

const frameColumn: CSSProperties = {
  display: 'grid',
  gap: 'var(--manti-space-2)',
};

const frameBox: CSSProperties = {
  inlineSize: '100%',
  border: '1px solid var(--manti-border)',
  borderRadius: 'var(--manti-radius-md)',
  background: 'var(--manti-bg)',
};

const monoText: CSSProperties = {
  fontFamily: 'var(--manti-font-mono)',
};

function EntryStyles({ componentCss }: { componentCss: string }) {
  useLayoutEffect(() => {
    const baseStyle = document.createElement('style');
    baseStyle.dataset.mantiStyles = 'base';
    baseStyle.textContent = baseCss;

    const componentStyle = document.createElement('style');
    componentStyle.dataset.mantiStyles = 'component';
    componentStyle.textContent = componentCss;

    document.head.append(baseStyle, componentStyle);
    return () => {
      baseStyle.remove();
      componentStyle.remove();
    };
  }, [componentCss]);

  return null;
}

function ButtonSpecimen() {
  return (
    <div style={specimenStack} data-specimen-root="button">
      <div style={buttonRow}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="tertiary">Tertiary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="link">Link action</Button>
      </div>
      <div style={buttonRow}>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </div>
      <div style={buttonRow}>
        <Button disabled>Disabled</Button>
        <Button loading>Saving</Button>
      </div>
    </div>
  );
}

function SelectSpecimen() {
  return (
    <div style={specimenStack} data-specimen-root="select">
      <Select
        label="Discipline"
        placeholder="Choose a discipline…"
        items={SELECT_ITEMS}
      />
      <Select
        label="Compact"
        size="sm"
        defaultValue={['design']}
        items={SELECT_ITEMS}
      />
      <Select
        label="Filled large"
        size="lg"
        variant="fill"
        defaultValue={['engineering']}
        items={SELECT_ITEMS}
      />
      <Select
        label="Disabled"
        disabled
        defaultValue={['tokens']}
        items={SELECT_ITEMS}
      />
    </div>
  );
}

function DatePickerSpecimen() {
  return (
    <div style={specimenStack} data-specimen-root="date-picker">
      <DatePicker label="Release date" defaultValue={['2026-12-13']} />
      <DatePicker label="Compact" size="sm" defaultValue={['2026-12-20']} />
      <DatePicker label="Large" size="lg" defaultValue={['2026-12-25']} />
      <DatePicker label="Disabled" disabled defaultValue={['2026-12-13']} />
    </div>
  );
}

export const ButtonIndex: Story = () => <ButtonSpecimen />;
ButtonIndex.storyName = 'Button (index.css)';
ButtonIndex.meta = { layout: 'padded' };

export const ButtonEntry: Story = () => (
  <>
    <EntryStyles componentCss={buttonCss} />
    <ButtonSpecimen />
  </>
);
ButtonEntry.storyName = 'Button (base.css + button.css)';
ButtonEntry.meta = { layout: 'padded', mantiStyles: false };

export const SelectIndex: Story = () => <SelectSpecimen />;
SelectIndex.storyName = 'Select (index.css)';
SelectIndex.meta = { layout: 'padded' };

export const SelectEntry: Story = () => (
  <>
    <EntryStyles componentCss={selectCss} />
    <SelectSpecimen />
  </>
);
SelectEntry.storyName = 'Select (base.css + select.css)';
SelectEntry.meta = { layout: 'padded', mantiStyles: false };

export const DatePickerIndex: Story = () => <DatePickerSpecimen />;
DatePickerIndex.storyName = 'DatePicker (index.css)';
DatePickerIndex.meta = { layout: 'padded' };

export const DatePickerEntry: Story = () => (
  <>
    <EntryStyles componentCss={datePickerCss} />
    <DatePickerSpecimen />
  </>
);
DatePickerEntry.storyName = 'DatePicker (base.css + date-picker.css)';
DatePickerEntry.meta = { layout: 'padded', mantiStyles: false };

interface DiffReport {
  status: 'loading' | 'match' | 'mismatch';
  partsCount: number;
  mismatches: string[];
  isolated: boolean;
}

function storyPreviewUrl(storyId: string, theme: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('story', storyId);
  url.searchParams.set('mode', 'preview');
  url.searchParams.set('theme', theme);
  return url.toString();
}

function syncFrameRootAttributes(doc: Document | null) {
  if (!doc) return;
  const parentRoot = document.documentElement;
  if (parentRoot.dataset.theme) {
    doc.documentElement.dataset.theme = parentRoot.dataset.theme;
  }
  if (parentRoot.dataset.radius) {
    doc.documentElement.dataset.radius = parentRoot.dataset.radius;
  }
}

function compareDocuments(
  indexDoc: Document,
  entryDoc: Document,
  scopeRoot: string,
): DiffReport | null {
  const hasIndexSheet = Boolean(
    indexDoc.querySelector('style[data-manti-styles="index"]'),
  );
  const entryHasIndexSheet = Boolean(
    entryDoc.querySelector('style[data-manti-styles="index"]'),
  );
  const entryHasBase = Boolean(
    entryDoc.querySelector('style[data-manti-styles="base"]'),
  );
  const entryHasComponent = Boolean(
    entryDoc.querySelector('style[data-manti-styles="component"]'),
  );

  const indexContainer = indexDoc.querySelector(
    `[data-specimen-root="${scopeRoot}"]`,
  );
  const entryContainer = entryDoc.querySelector(
    `[data-specimen-root="${scopeRoot}"]`,
  );
  if (
    !hasIndexSheet ||
    !entryHasBase ||
    !entryHasComponent ||
    !indexContainer ||
    !entryContainer
  ) {
    return null;
  }

  const indexParts = Array.from(
    indexDoc.querySelectorAll<HTMLElement>('[data-scope][data-part]'),
  );
  const entryParts = Array.from(
    entryDoc.querySelectorAll<HTMLElement>('[data-scope][data-part]'),
  );

  const mismatches: string[] = [];
  if (entryHasIndexSheet) {
    mismatches.push('entry frame unexpectedly loaded index.css');
  }
  if (indexParts.length !== entryParts.length) {
    mismatches.push(
      `part count differs: index=${indexParts.length} vs entry=${entryParts.length}`,
    );
  }

  const count = Math.min(indexParts.length, entryParts.length);
  for (let i = 0; i < count; i++) {
    const left = indexParts[i];
    const right = entryParts[i];
    const label = `${left.dataset.scope}[${left.dataset.part}]#${i}`;
    const leftStyle = indexDoc.defaultView?.getComputedStyle(left);
    const rightStyle = entryDoc.defaultView?.getComputedStyle(right);
    if (!leftStyle || !rightStyle) continue;

    for (const property of COMPARED_PROPERTIES) {
      const a = leftStyle.getPropertyValue(property);
      const b = rightStyle.getPropertyValue(property);
      if (a !== b) {
        mismatches.push(`${label} ${property}: index="${a}" vs entry="${b}"`);
      }
    }
  }

  return {
    status: mismatches.length === 0 ? 'match' : 'mismatch',
    partsCount: count,
    mismatches,
    isolated: !entryHasIndexSheet && entryHasBase && entryHasComponent,
  };
}

interface ComparisonPairProps {
  title: string;
  entrySpecifier: string;
  scopeRoot: string;
  indexStoryId: string;
  entryStoryId: string;
  frameHeight: string;
}

function ComparisonPair({
  title,
  entrySpecifier,
  scopeRoot,
  indexStoryId,
  entryStoryId,
  frameHeight,
}: ComparisonPairProps) {
  const indexRef = useRef<HTMLIFrameElement>(null);
  const entryRef = useRef<HTMLIFrameElement>(null);
  const [theme] = useState(
    () => document.documentElement.dataset.theme ?? 'dark',
  );
  const [report, setReport] = useState<DiffReport>({
    status: 'loading',
    partsCount: 0,
    mismatches: [],
    isolated: false,
  });

  const measure = useCallback(() => {
    const indexDoc = indexRef.current?.contentDocument ?? null;
    const entryDoc = entryRef.current?.contentDocument ?? null;
    syncFrameRootAttributes(indexDoc);
    syncFrameRootAttributes(entryDoc);
    if (!indexDoc || !entryDoc) return false;
    const next = compareDocuments(indexDoc, entryDoc, scopeRoot);
    if (!next) return false;
    setReport(next);
    return true;
  }, [scopeRoot]);

  useEffect(() => {
    let active = true;
    const poll = window.setInterval(() => {
      if (!active) return;
      if (measure()) {
        window.clearInterval(poll);
      }
    }, 150);

    const observer = new MutationObserver(() => {
      requestAnimationFrame(() => {
        if (active) measure();
      });
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-radius'],
    });

    return () => {
      active = false;
      window.clearInterval(poll);
      observer.disconnect();
    };
  }, [measure]);

  const badgeVariant =
    report.status === 'match'
      ? 'success'
      : report.status === 'mismatch'
        ? 'danger'
        : 'secondary';

  return (
    <section style={pairSection} data-comparison-pair={scopeRoot}>
      <div style={pairHeader}>
        <div>
          <Heading level={2} size="lg">
            {title}
          </Heading>
          <Text size="xs" emphasis="muted" style={monoText}>
            @manti-ui/styles/index.css vs @manti-ui/styles/base.css +{' '}
            {entrySpecifier}
          </Text>
        </div>
        <div style={buttonRow}>
          <Badge variant={badgeVariant} data-parity-status={report.status}>
            {report.status === 'loading'
              ? 'Measuring…'
              : report.status === 'match'
                ? `Match (${report.partsCount} parts × ${COMPARED_PROPERTIES.length} props, 0 diffs)`
                : `${report.mismatches.length} mismatch(es)`}
          </Badge>
          <Button size="sm" variant="outline" onClick={() => measure()}>
            Re-check
          </Button>
        </div>
      </div>

      {report.mismatches.length > 0 && (
        <Text size="xs" style={monoText}>
          {report.mismatches.slice(0, 6).join(' · ')}
        </Text>
      )}

      <div style={pairGrid}>
        <div style={frameColumn}>
          <Text size="xs/semibold" emphasis="muted" style={monoText}>
            index.css
          </Text>
          <iframe
            ref={indexRef}
            title={`${title} with index.css`}
            src={storyPreviewUrl(indexStoryId, theme)}
            onLoad={() => measure()}
            style={{ ...frameBox, blockSize: frameHeight }}
          />
        </div>
        <div style={frameColumn}>
          <Text size="xs/semibold" emphasis="muted" style={monoText}>
            base.css + {entrySpecifier}
          </Text>
          <iframe
            ref={entryRef}
            title={`${title} with base.css and ${entrySpecifier}`}
            src={storyPreviewUrl(entryStoryId, theme)}
            onLoad={() => measure()}
            style={{ ...frameBox, blockSize: frameHeight }}
          />
        </div>
      </div>
    </section>
  );
}

export const Comparison: Story = () => (
  <div style={comparisonPage}>
    <div>
      <Heading level={1} size="xl">
        Per-component CSS parity
      </Heading>
      <Text size="sm" emphasis="muted">
        Each right-hand frame opts out of <code>index.css</code> and loads only{' '}
        <code>@manti-ui/styles/base.css</code> plus one component stylesheet.
        Open the Select or DatePicker triggers in either frame and click
        Re-check to verify portalled popups too.
      </Text>
    </div>

    <ComparisonPair
      title="Button"
      entrySpecifier="@manti-ui/styles/components/button.css"
      scopeRoot="button"
      indexStoryId="foundations--per-component-css--button-index-css-"
      entryStoryId="foundations--per-component-css--button-base-css-button-css-"
      frameHeight="14rem"
    />
    <ComparisonPair
      title="Select"
      entrySpecifier="@manti-ui/styles/components/select.css"
      scopeRoot="select"
      indexStoryId="foundations--per-component-css--select-index-css-"
      entryStoryId="foundations--per-component-css--select-base-css-select-css-"
      frameHeight="26rem"
    />
    <ComparisonPair
      title="DatePicker"
      entrySpecifier="@manti-ui/styles/components/date-picker.css"
      scopeRoot="date-picker"
      indexStoryId="foundations--per-component-css--date-picker-index-css-"
      entryStoryId="foundations--per-component-css--date-picker-base-css-date-picker-css-"
      frameHeight="28rem"
    />
  </div>
);
Comparison.storyName = 'Comparison';
Comparison.meta = { layout: 'padded' };
