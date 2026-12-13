import type { ComponentMeta } from '../component-meta-types';

// ContextMenu reuses the `menu` style scope, so its anatomy selectors and
// component tokens resolve against `menu`.
export const meta: ComponentMeta = {
  scope: 'menu',
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      description:
        'Required region that opens the menu on right-click or long-press.',
    },
    {
      name: 'items',
      type: 'MenuItem[]',
      description:
        'Required recursive menu contents, including link items (`href`/`target`/`rel` or polymorphic `as`), groups, options, and nested submenus.',
    },
    {
      name: 'footer',
      type: 'ReactNode',
      description:
        'Non-command content rendered inside the floating panel below `role="menu"` (such as an inline theme `SegmentedControl`). Arrow keys and typeahead skip it; Tab moves into it, interacting with it keeps the menu open, and Escape or an outside press closes the panel.',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description:
        'Row rhythm of the panel: type, padding, and icon size. Submenus inherit it.',
    },
    {
      name: 'onSelect',
      type: '(value: string) => void',
      description: 'Called with the value of the selected command.',
    },
    {
      name: 'navigate',
      type: '(details: MenuNavigateDetails) => void',
      description:
        'Called when keyboard Enter activates a link item. Defaults to clicking the anchor element so native links and router `Link` components navigate normally.',
    },
    {
      name: 'open',
      type: 'boolean',
      description: 'Controlled open state.',
    },
    {
      name: 'defaultOpen',
      type: 'boolean',
      description: 'Initial open state for uncontrolled usage.',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      description: 'Called whenever the open state changes.',
    },
    {
      name: 'highlightedValue',
      type: 'string | null',
      description:
        'Controlled highlighted item value. When set, wins over the default of opening a radio menu at its checked option.',
    },
    {
      name: 'defaultHighlightedValue',
      type: 'string | null',
      description:
        'Initial highlighted item value for uncontrolled usage. When set, wins over the default of opening a radio menu at its checked option.',
    },
    {
      name: 'onHighlightChange',
      type: '(value: string | null) => void',
      description: 'Called whenever the highlighted item changes.',
    },
  ],
  anatomy: [
    {
      part: 'positioner',
      description: 'Positions the floating panel at the pointer.',
    },
    { part: 'content', description: 'The translucent menu panel.' },
    {
      part: 'list',
      description:
        'The `role="menu"` command list rendered inside `content` when `footer` is present.',
    },
    {
      part: 'footer',
      description:
        'Non-command footer slot rendered inside `content` outside `role="menu"`.',
    },
    { part: 'item', description: 'A selectable command.' },
    { part: 'trigger-item', description: 'A nested-menu trigger.' },
    { part: 'item-icon', description: 'A leading icon on a command.' },
    { part: 'item-text', description: 'The command label.' },
    {
      part: 'submenu-indicator',
      description: 'Directional affordance on a nested-menu trigger.',
    },
    {
      part: 'item-shortcut',
      description: 'The trailing keyboard-shortcut hint.',
    },
    { part: 'item-group-label', description: 'The title of a command group.' },
    { part: 'separator', description: 'A horizontal divider between groups.' },
  ],
};
