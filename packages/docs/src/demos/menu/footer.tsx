import { useState } from 'react';
import { Button, Menu, SegmentedControl, Text } from '@manti-ui/react';
import type { MenuItem } from '@manti-ui/react';

const items: MenuItem[] = [
  {
    type: 'group',
    label: 'Account',
    items: [
      { value: 'profile', label: 'Profile', href: '#profile' },
      { value: 'settings', label: 'Settings', href: '#settings' },
    ],
  },
  { type: 'separator' },
  { value: 'sign-out', label: 'Sign out', tone: 'danger' },
];

export default function MenuFooter() {
  const [theme, setTheme] = useState('system');
  return (
    <Menu
      trigger={<Button variant="tertiary">Account</Button>}
      items={items}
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
}
