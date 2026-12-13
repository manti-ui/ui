import type { CSSProperties } from 'react';
import { RadioGroup } from '@manti-ui/react';

const items = [
  {
    value: 'public',
    label: 'Public',
    description: 'Anyone on the web can view this page.',
  },
  {
    value: 'unlisted',
    label: 'Unlisted',
    description: 'Accessible to anyone with the direct link.',
  },
  {
    value: 'private',
    label: 'Private',
    description: 'Only invited workspace members can view it.',
    disabled: true,
  },
];

export default function RadioGroupCards() {
  return (
    <RadioGroup
      label="Visibility"
      layout="card"
      items={items}
      defaultValue="public"
      style={{ '--manti-radio-group-columns': 3 } as CSSProperties}
    />
  );
}
