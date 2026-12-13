import type { Story, StoryDefault } from '@ladle/react';
import { useState } from 'react';

import { ContextMenu } from './ContextMenu.js';
import type { ContextMenuProps } from './ContextMenu.js';
import type { MenuItem } from '../Menu/Menu.js';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';
import { Text } from '../Text/Text.js';

const items: MenuItem[] = [
  { value: 'back', label: 'Back', shortcut: '⌘[' },
  { value: 'forward', label: 'Forward', shortcut: '⌘]', disabled: true },
  { value: 'reload', label: 'Reload', shortcut: '⌘R' },
  { type: 'separator' },
  {
    type: 'group',
    label: 'Edit',
    items: [
      { value: 'cut', label: 'Cut', shortcut: '⌘X' },
      { value: 'copy', label: 'Copy', shortcut: '⌘C' },
      { value: 'paste', label: 'Paste', shortcut: '⌘V' },
    ],
  },
];

const Region = () => (
  <div
    style={{
      display: 'grid',
      placeItems: 'center',
      width: '20rem',
      height: '11rem',
      borderRadius: 'var(--manti-radius-lg)',
      border: '1px dashed var(--manti-border-strong)',
      color: 'var(--manti-text-muted)',
      fontSize: 'var(--manti-text-sm)',
      userSelect: 'none',
    }}
  >
    Right-click anywhere here
  </div>
);

export default {
  title: 'Components/ContextMenu',
  args: {
    items,
    children: <Region />,
  },
  argTypes: {
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
  },
  meta: { layout: 'centered' },
} satisfies StoryDefault<ContextMenuProps>;

export const Playground: Story<ContextMenuProps> = (args) => (
  <ContextMenu {...args} />
);

export const WithFooter: Story<ContextMenuProps> = (args) => {
  const [theme, setTheme] = useState('system');
  return (
    <ContextMenu
      {...args}
      footer={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--manti-space-3)',
          }}
        >
          <Text
            as="span"
            size="xs"
            emphasis="muted"
            style={{ paddingInlineStart: 'var(--manti-space-3)' }}
          >
            Theme
          </Text>
          <SegmentedControl
            size="sm"
            value={theme}
            onValueChange={setTheme}
            rootProps={{ 'aria-label': 'Theme' }}
            items={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
              { value: 'system', label: 'System' },
            ]}
          />
        </div>
      }
    />
  );
};
