import type { CSSProperties } from 'react';
import type { Story, StoryDefault } from '@ladle/react';

import { Code } from '../Code/Code.js';
import { Text } from '../Text/Text.js';
import { RadioGroup } from './RadioGroup.js';
import type { RadioGroupItem, RadioGroupProps } from './RadioGroup.js';

const GlobeIcon = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="6" />
    <path d="M2 8h12M8 2c1.8 1.6 2.7 3.7 2.7 6S9.8 12.4 8 14c-1.8-1.6-2.7-3.7-2.7-6S6.2 3.6 8 2Z" />
  </svg>
);

const LinkIcon = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6.5 9.5a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2L7.3 4.5" />
    <path d="M9.5 6.5a3 3 0 0 0-4.2 0l-2 2a3 3 0 0 0 4.2 4.2l1.2-1.2" />
  </svg>
);

const LockIcon = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="7" width="10" height="7" rx="1.5" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
  </svg>
);

const SparkIcon = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M8 2v12M2 8h12M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" />
  </svg>
);

const LayersIcon = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m8 2.5 6 3.2-6 3.3-6-3.3 6-3.2Z" />
    <path d="m2 8.5 6 3.3 6-3.3" />
    <path d="m2 11.3 6 3.2 6-3.2" />
  </svg>
);

const ShieldIcon = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M8 2 3 4v4c0 3.1 2.1 5.3 5 6 2.9-.7 5-2.9 5-6V4L8 2Z" />
  </svg>
);

const visibilityItems: RadioGroupItem[] = [
  {
    value: 'public',
    label: 'Public',
    description: 'Anyone on the web can discover and view this page.',
    icon: <GlobeIcon />,
  },
  {
    value: 'unlisted',
    label: 'Unlisted',
    description: 'Hidden from search, accessible to anyone with the link.',
    icon: <LinkIcon />,
  },
  {
    value: 'private',
    label: 'Private',
    description: 'Only invited workspace members can open it.',
    icon: <LockIcon />,
  },
];

const planItems: RadioGroupItem[] = [
  {
    value: 'starter',
    label: 'Starter',
    description: 'Core primitives for personal projects and prototypes.',
    icon: <SparkIcon />,
  },
  {
    value: 'team',
    label: 'Team',
    description: 'Shared design tokens, themes, and multi-app presets.',
    icon: <LayersIcon />,
  },
  {
    value: 'enterprise',
    label: 'Enterprise',
    description: 'Dedicated support, audit logs, and custom SLAs.',
    icon: <ShieldIcon />,
  },
  {
    value: 'public-cloud',
    label: 'Public Cloud',
    description: 'Managed multi-region hosting with automatic failover.',
    icon: <GlobeIcon />,
  },
  {
    value: 'private-link',
    label: 'Private Link',
    description: 'Direct VPC peering with zero public ingress.',
    icon: <LinkIcon />,
  },
  {
    value: 'airgapped',
    label: 'Self-hosted',
    description: 'Run inside your own network with full key custody.',
    icon: <LockIcon />,
  },
];

export default {
  title: 'Components/RadioGroup',
  args: {
    label: 'Cooking method',
    variant: 'primary',
    layout: 'list',
    defaultValue: 'boiled',
    items: [
      { value: 'boiled', label: 'Boiled' },
      { value: 'steamed', label: 'Steamed' },
      { value: 'fried', label: 'Fried', disabled: true },
    ],
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'info',
        'danger',
        'outline',
      ],
    },
    layout: {
      control: { type: 'inline-radio' },
      options: ['list', 'card'],
    },
    orientation: {
      control: { type: 'inline-radio' },
      options: ['vertical', 'horizontal'],
    },
  },
  meta: { layout: 'padded' },
} satisfies StoryDefault<RadioGroupProps>;

export const Playground: Story<RadioGroupProps> = (args) => (
  <RadioGroup {...args} />
);

export const Horizontal: Story<RadioGroupProps> = (args) => (
  <RadioGroup {...args} />
);
Horizontal.args = { orientation: 'horizontal', label: 'Spice level' };

export const WithDescription: Story<RadioGroupProps> = (args) => (
  <div style={{ maxWidth: '28rem' }}>
    <RadioGroup
      {...args}
      label="Visibility"
      defaultValue="public"
      items={visibilityItems.map(({ value, label, description }) => ({
        value,
        label,
        description,
      }))}
    />
  </div>
);

export const WithIcon: Story<RadioGroupProps> = (args) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--manti-space-6)',
      maxWidth: '28rem',
    }}
  >
    <RadioGroup
      {...args}
      label="Visibility (icon only)"
      defaultValue="public"
      items={visibilityItems.map(({ value, label, icon }) => ({
        value,
        label,
        icon,
      }))}
    />
    <RadioGroup
      {...args}
      label="Visibility (icon and description)"
      defaultValue="unlisted"
      items={visibilityItems}
    />
  </div>
);

export const CardMode: Story<RadioGroupProps> = (args) => (
  <div style={{ maxWidth: '28rem' }}>
    <RadioGroup
      {...args}
      layout="card"
      label="Visibility"
      defaultValue="public"
      items={visibilityItems}
    />
  </div>
);

export const CardGrid: Story<RadioGroupProps> = (args) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--manti-space-3)',
      maxWidth: '48rem',
    }}
  >
    <Text size="sm" emphasis="muted">
      Three-column tile grid driven by <Code>--manti-radio-group-columns</Code>.
    </Text>
    <RadioGroup
      {...args}
      layout="card"
      label="Deployment tier"
      defaultValue="team"
      style={{ '--manti-radio-group-columns': 3 } as CSSProperties}
      items={planItems}
    />
  </div>
);

export const DisabledCardItem: Story<RadioGroupProps> = (args) => (
  <div style={{ maxWidth: '40rem' }}>
    <RadioGroup
      {...args}
      layout="card"
      label="Release channel"
      defaultValue="public"
      style={{ '--manti-radio-group-columns': 3 } as CSSProperties}
      items={[
        visibilityItems[0],
        visibilityItems[1],
        {
          ...visibilityItems[2],
          description: 'Requires an Enterprise workspace.',
          disabled: true,
        },
      ]}
    />
  </div>
);
