/**
 * Props and anatomy used by the component reference. Component tokens are read
 * from `@manti-ui/tokens` instead of being duplicated here.
 */

import type { ComponentMeta } from './component-meta-types';

export type {
  AnatomyPart,
  ComponentMeta,
  PropRow,
} from './component-meta-types';

// A small core lives inline. Other components keep metadata in
// ./components/<key>.ts and are collected below.
const inlineMeta: Record<string, ComponentMeta> = {
  button: {
    scope: 'button',
    props: [
      {
        name: 'variant',
        type: `ButtonVariant`,
        default: `'primary'`,
        description:
          'Color hue. Supports built-in hues (primary, success, info, danger) and any custom [data-variant] token block. Emphasis values (secondary, tertiary, outline, link) remain as deprecated aliases until 1.0.',
      },
      {
        name: 'appearance',
        type: `'solid' | 'soft' | 'outline' | 'ghost' | 'link'`,
        default: `'solid'`,
        description:
          'Visual emphasis, orthogonal to variant. Combines with any built-in or custom hue.',
      },
      {
        name: 'size',
        type: `'xs' | 'sm' | 'md' | 'lg'`,
        default: `'md'`,
        description:
          'Control size. xs is a Button-only compact step outside the shared sm | md | lg channel.',
      },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        description: 'Show a spinner, block interaction, and preserve width.',
      },
      {
        name: 'fullWidth',
        type: 'boolean',
        default: 'false',
        description: 'Stretch to fill the available inline space.',
      },
      {
        name: 'iconOnly',
        type: 'boolean',
        default: 'false',
        description: 'Render as a square icon button. Provide an aria-label.',
      },
      {
        name: 'noWrap',
        type: 'boolean',
        default: 'false',
        description:
          'Keep the label on a single line instead of wrapping when space is tight.',
      },
      {
        name: 'leadingIcon',
        type: 'ReactNode',
        description: 'Content placed before the label.',
      },
      {
        name: 'trailingIcon',
        type: 'ReactNode',
        description: 'Content placed after the label.',
      },
      {
        name: 'as',
        type: 'ElementType',
        default: `'button'`,
        description:
          'Polymorphic root. Native props and ref follow the selected element.',
      },
    ],
    anatomy: [
      { part: 'root', description: 'The <button> element.' },
      { part: 'spinner', description: 'Loading indicator (when loading).' },
      { part: 'label', description: 'Wraps icons and children.' },
      {
        part: 'leading-icon',
        description: 'Decorative leading icon wrapper.',
      },
      {
        part: 'trailing-icon',
        description: 'Decorative trailing icon wrapper.',
      },
    ],
  },

  switch: {
    scope: 'switch',
    props: [
      {
        name: 'size',
        type: `'sm' | 'md'`,
        default: `'md'`,
        description: 'Control size.',
      },
      {
        name: 'checked',
        type: 'boolean',
        description: 'Controlled checked state.',
      },
      {
        name: 'defaultChecked',
        type: 'boolean',
        description: 'Initial checked state when uncontrolled.',
      },
      {
        name: 'onCheckedChange',
        type: '(checked: boolean) => void',
        description: 'Called whenever the checked state changes.',
      },
      {
        name: 'children',
        type: 'ReactNode',
        description: 'Optional trailing label.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        description: 'Disable the control.',
      },
      {
        name: 'name / value',
        type: 'string',
        description: 'Form field name and submitted value when checked.',
      },
      {
        name: 'rootProps / inputProps',
        type: 'LabelHTMLAttributes / InputHTMLAttributes',
        description:
          'Props for the wrapping label and actual role=switch input.',
      },
    ],
    anatomy: [
      { part: 'root', description: 'The <label> wrapping the control.' },
      { part: 'control', description: 'The track.' },
      { part: 'thumb', description: 'The sliding knob.' },
      { part: 'hidden-input', description: 'Visually hidden checkbox input.' },
      { part: 'label', description: 'Optional trailing label text.' },
    ],
  },

  card: {
    scope: 'card',
    props: [
      {
        name: 'elevated',
        type: 'boolean',
        default: 'false',
        description: 'Strengthen the card surface tint.',
      },
      {
        name: 'interactive',
        type: 'boolean',
        default: 'false',
        description: 'Apply the smooth hover lift. Pair with real semantics.',
      },
      {
        name: 'as',
        type: 'ElementType',
        default: `'div'`,
        description: 'Polymorphic semantic root such as article, aside, or li.',
      },
    ],
    anatomy: [
      { part: 'root', description: 'The signature pillowy surface.' },
      {
        part: 'header',
        description: 'Card.Header — title + description region.',
      },
      { part: 'title', description: 'Card.Title — the heading.' },
      {
        part: 'description',
        description: 'Card.Description — supporting copy.',
      },
      { part: 'body', description: 'Card.Body — main content.' },
      { part: 'footer', description: 'Card.Footer — actions / meta.' },
    ],
  },

  badge: {
    scope: 'badge',
    props: [
      {
        name: 'variant',
        type: `BadgeVariant`,
        default: `'secondary'`,
        description:
          'Color hue. Supports built-in hues (primary, success, info, danger) and any custom [data-variant] token block. Emphasis values (secondary, outline) remain as deprecated aliases until 1.0.',
      },
      {
        name: 'appearance',
        type: `'solid' | 'soft' | 'outline'`,
        default: `'solid'`,
        description:
          'Visual emphasis, orthogonal to variant. Defaults to soft when variant is omitted, or solid when a hue variant is set.',
      },
      {
        name: 'size',
        type: `'sm' | 'md'`,
        default: `'sm'`,
        description: 'Chip size.',
      },
      {
        name: 'dot',
        type: 'boolean',
        default: 'false',
        description: 'Show a leading status dot.',
      },
      {
        name: 'as',
        type: 'ElementType',
        default: `'span'`,
        description:
          'Polymorphic root, for example an anchor when the badge navigates.',
      },
    ],
    anatomy: [
      { part: 'root', description: 'The chip element.' },
      { part: 'dot', description: 'Leading status indicator (when dot).' },
    ],
  },

  alert: {
    scope: 'alert',
    props: [
      {
        name: 'variant',
        type: 'AlertVariant',
        default: `'secondary'`,
        description:
          'Semantic treatment: primary, secondary, success, info, or danger.',
      },
      {
        name: 'title',
        type: 'ReactNode',
        description: 'Bold leading line.',
      },
      {
        name: 'icon',
        type: 'ReactNode',
        description: 'Leading status icon.',
      },
      {
        name: 'onDismiss',
        type: '() => void',
        description: 'Show a close button and handle dismissal.',
      },
      {
        name: 'role',
        type: `'status' | 'alert'`,
        description: 'Auto-escalates to alert for the danger variant.',
      },
      {
        name: 'actions / footer',
        type: 'ReactNode',
        description:
          'One or more product actions rendered below the description.',
      },
    ],
    anatomy: [
      { part: 'root', description: 'The alert container.' },
      { part: 'icon', description: 'Leading status icon.' },
      { part: 'content', description: 'Title + description wrapper.' },
      { part: 'title', description: 'The bold leading line.' },
      { part: 'description', description: 'Supporting copy.' },
      { part: 'actions', description: 'Product actions or footer content.' },
      { part: 'dismiss', description: 'Close button (when onDismiss).' },
    ],
  },

  tabs: {
    scope: 'tabs',
    props: [
      {
        name: 'items',
        type: 'TabItem[]',
        description:
          'Each item: value, label, content, optional icon/disabled.',
      },
      {
        name: 'variant',
        type: `'line' | 'pill' | 'soft'`,
        default: `'line'`,
        description: 'Visual style.',
      },
      {
        name: 'size',
        type: `'sm' | 'md'`,
        default: `'md'`,
        description:
          'Control size. `sm` tightens the triggers for compact, embedded usage.',
      },
      {
        name: 'value',
        type: 'string',
        description: 'Controlled selected value.',
      },
      {
        name: 'defaultValue',
        type: 'string',
        description: 'Initial selection (defaults to the first item).',
      },
      {
        name: 'onValueChange',
        type: '(value: string) => void',
        description: 'Called when the selected value changes.',
      },
      {
        name: 'orientation',
        type: `'horizontal' | 'vertical'`,
        description: 'Layout direction.',
      },
    ],
    anatomy: [
      { part: 'root', description: 'The tabs container.' },
      { part: 'list', description: 'The trigger row.' },
      { part: 'trigger', description: 'A tab button.' },
      { part: 'indicator', description: 'The sliding active marker.' },
      { part: 'content', description: 'A tab panel.' },
    ],
  },

  dialog: {
    scope: 'dialog',
    props: [
      {
        name: 'trigger',
        type: 'ReactElement',
        description: 'Element cloned with the open trigger props.',
      },
      {
        name: 'title',
        type: 'ReactNode',
        description: 'Heading shown at the top.',
      },
      {
        name: 'description',
        type: 'ReactNode',
        description: 'Supporting copy under the title.',
      },
      {
        name: 'children',
        type: 'ReactNode | (({ close }) => ReactNode)',
        description: 'Body; accepts a render function receiving { close }.',
      },
      {
        name: 'footer',
        type: 'ReactNode | (({ close }) => ReactNode)',
        description: 'Footer actions; also receives { close }.',
      },
      {
        name: 'size',
        type: `'sm' | 'md' | 'lg'`,
        default: `'md'`,
        description: 'Width preset.',
      },
      {
        name: 'open / defaultOpen',
        type: 'boolean',
        description: 'Controlled / uncontrolled open state.',
      },
      {
        name: 'onOpenChange',
        type: '(open: boolean) => void',
        description: 'Called whenever the open state changes.',
      },
      {
        name: 'modal',
        type: 'boolean',
        default: 'true',
        description: 'Trap pointer interaction and hide content below.',
      },
    ],
    anatomy: [
      { part: 'trigger', description: 'The cloned opener element.' },
      { part: 'backdrop', description: 'The dimmed scrim.' },
      { part: 'positioner', description: 'Centers the content.' },
      { part: 'content', description: 'The translucent panel.' },
      { part: 'title', description: 'The heading.' },
      { part: 'description', description: 'Supporting copy.' },
      { part: 'body', description: 'The main content region.' },
      { part: 'footer', description: 'The actions region.' },
    ],
  },

  tooltip: {
    scope: 'tooltip',
    props: [
      {
        name: 'content',
        type: 'ReactNode',
        description: 'The tooltip content.',
      },
      {
        name: 'children',
        type: 'ReactNode',
        description: 'The trigger (wrapped in an inline trigger).',
      },
      {
        name: 'openDelay',
        type: 'number',
        description: 'Delay before opening, in ms.',
      },
      {
        name: 'closeDelay',
        type: 'number',
        description: 'Delay before closing, in ms.',
      },
      {
        name: 'interactive',
        type: 'boolean',
        description: 'Keep open while hovering the content.',
      },
      {
        name: 'placement',
        type: 'Placement',
        description: 'Placement relative to the trigger.',
      },
      {
        name: 'showArrow',
        type: 'boolean',
        default: 'true',
        description: 'Render the arrow pointing at the trigger.',
      },
      {
        name: 'open / defaultOpen / onOpenChange',
        type: 'controlled state',
        description: 'Controlled or uncontrolled open state.',
      },
      {
        name: 'portalled / portalContainer',
        type: 'boolean / RefObject<HTMLElement>',
        description: 'Portal the content, optionally into a custom host.',
      },
    ],
    anatomy: [
      { part: 'trigger', description: 'Inline wrapper around the child.' },
      { part: 'positioner', description: 'Positions the floating content.' },
      { part: 'content', description: 'The floating label.' },
      { part: 'arrow', description: 'The arrow pointing at the trigger.' },
    ],
  },
};

// Auto-collect every component meta file. Dropping src/data/components/<key>.ts
// registers that component and flips it to "documented" in the catalog grid.
const fileMeta = Object.fromEntries(
  Object.entries(
    import.meta.glob<{ meta: ComponentMeta }>('./components/*.ts', {
      eager: true,
    }),
  ).map(([path, mod]) => [
    path.replace(/^\.\/components\//, '').replace(/\.ts$/, ''),
    mod.meta,
  ]),
);

export const componentMeta: Record<string, ComponentMeta> = {
  ...inlineMeta,
  ...fileMeta,
};

export interface CatalogEntry {
  name: string;
  /** Metadata and token-registry key. */
  key: string;
  /** Documentation route. */
  slug: string;
  summary: string;
  documented: boolean;
}

const DOCUMENTED = new Set(Object.keys(componentMeta));

function entry(
  name: string,
  key: string,
  summary: string,
  slug = `/components/${key}`,
): CatalogEntry {
  return { name, key, slug, summary, documented: DOCUMENTED.has(key) };
}

/** The whole library, for the Components overview grid. */
export const componentCatalog: CatalogEntry[] = [
  entry('Accordion', 'accordion', 'Stacked, collapsible disclosure sections.'),
  entry('Alert', 'alert', 'Inline status message with variant and dismiss.'),
  entry('Avatar', 'avatar', 'User image with initials fallback.'),
  entry('Badge', 'badge', 'Compact status chip.'),
  entry(
    'Blockquote',
    'blockquote',
    'Semantic long-form quotation.',
    '/typography/blockquote',
  ),
  entry('Button', 'button', 'Action with variants, sizes, icons, and loading.'),
  entry(
    'Calendar',
    'calendar',
    'Full month-grid surface with per-day content.',
  ),
  entry('Card', 'card', 'The signature pillowy surface.'),
  entry('Carousel', 'carousel', 'Swipeable slide track.'),
  entry('Checkbox', 'checkbox', 'Boolean choice with indeterminate.'),
  entry('Clipboard', 'clipboard', 'Copy-to-clipboard field.'),
  entry('Collapsible', 'collapsible', 'Single show/hide region.'),
  entry('Code', 'code', 'Token-backed inline code.', '/typography/code'),
  entry('ColorPicker', 'color-picker', 'Area + channel color selection.'),
  entry(
    'ColorSwatch',
    'color-swatch',
    'Named color swatch with a 3:1 contrast edge.',
  ),
  entry(
    'ColorSwatchPicker',
    'color-swatch-picker',
    'Single-select swatch grid or stack with typeahead.',
  ),
  entry('Combobox', 'combobox', 'Autocomplete text + listbox.'),
  entry('ContextMenu', 'context-menu', 'Right-click menu surface.'),
  entry('DataTable', 'data-table', 'Sortable data grid via TanStack table.'),
  entry('DatePicker', 'date-picker', 'Calendar date selection.'),
  entry('Dialog', 'dialog', 'Modal translucent panel.'),
  entry('Drawer', 'drawer', 'Edge-anchored sliding panel.'),
  entry('Editable', 'editable', 'Click-to-edit inline text.'),
  entry('FileUpload', 'file-upload', 'Drag-and-drop file input.'),
  entry('FloatingPanel', 'floating-panel', 'Draggable floating surface.'),
  entry(
    'Heading',
    'heading',
    'Titles whose rank and visual size stay independent.',
    '/typography/heading',
  ),
  entry('HoverCard', 'hover-card', 'Rich preview on hover.'),
  entry(
    'Input',
    'input',
    'Labeled text input with left/right content and password controls.',
  ),
  entry('Kbd', 'kbd', 'Semantic keyboard-input label.', '/typography/kbd'),
  entry('Listbox', 'listbox', 'Selectable option list.'),
  entry('Marquee', 'marquee', 'Continuous scrolling ticker.'),
  entry('Menu', 'menu', 'Dropdown command menu.'),
  entry('NavigationMenu', 'navigation-menu', 'Multi-column nav flyouts.'),
  entry('NumberInput', 'number-input', 'Stepper numeric field.'),
  entry('Pagination', 'pagination', 'Page navigation control.'),
  entry('PinInput', 'pin-input', 'One-character-per-box code input.'),
  entry('Popover', 'popover', 'Floating panel anchored to a trigger.'),
  entry('Progress', 'progress', 'Determinate / indeterminate progress.'),
  entry('RadioGroup', 'radio-group', 'Single choice among options.'),
  entry('RatingGroup', 'rating-group', 'Star rating input.'),
  entry('ScrollArea', 'scroll-area', 'Custom-scrollbar scrollable viewport.'),
  entry(
    'SegmentedControl',
    'segmented-control',
    'Single-select sliding segments.',
  ),
  entry('Select', 'select', 'Single / multi dropdown select.'),
  entry('SignaturePad', 'signature-pad', 'Draw-to-sign canvas.'),
  entry('Slider', 'slider', 'Single or range slider.'),
  entry('Spinner', 'spinner', 'Indeterminate loading indicator.'),
  entry('Splitter', 'splitter', 'Resizable split panes.'),
  entry('Steps', 'steps', 'Multi-step progress indicator.'),
  entry('Switch', 'switch', 'Smooth on/off toggle.'),
  entry('Tabs', 'tabs', 'Tabbed navigation.'),
  entry('TagsInput', 'tags-input', 'Token / chip text entry.'),
  entry(
    'Text',
    'text',
    'Body copy with a neutral emphasis ladder.',
    '/typography/text',
  ),
  entry('Textarea', 'textarea', 'Multiline text input.'),
  entry('TimePicker', 'time-picker', 'Time selection control.'),
  entry('Toast', 'toast', 'Transient notifications.'),
  entry('Toggle', 'toggle', 'Pressable two-state button.'),
  entry('ToggleGroup', 'toggle-group', 'Grouped toggles.'),
  entry('Tooltip', 'tooltip', 'Floating label on hover/focus.'),
  entry('Tour', 'tour', 'Guided product walkthrough.'),
  entry('TreeView', 'tree-view', 'Nested expandable tree.'),
];
