import { Button, Menu } from '@manti-ui/react';
import type { MenuItem } from '@manti-ui/react';

const items: MenuItem[] = [
  {
    type: 'group',
    label: 'Account',
    items: [
      { value: 'profile', label: 'Profile', href: '#profile' },
      { value: 'settings', label: 'Settings', href: '#settings' },
      { value: 'admin', label: 'Admin', href: '#admin', disabled: true },
    ],
  },
  { type: 'separator' },
  {
    value: 'docs',
    label: 'Documentation',
    href: 'https://manti.design',
    target: '_blank',
    rel: 'noopener noreferrer',
  },
  { type: 'separator' },
  { value: 'sign-out', label: 'Sign out', tone: 'danger' },
];

export default function MenuAccount() {
  return (
    <Menu trigger={<Button variant="tertiary">Account</Button>} items={items} />
  );
}
