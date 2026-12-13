import { Text } from '@manti-ui/react';

export default function TextStyleDemo() {
  return (
    <div className="text-list">
      <Text textStyle="label" size="xs" emphasis="muted">
        Section label
      </Text>
      <Text textStyle="label" size="sm/semibold">
        Account settings
      </Text>
      <Text textStyle="label" size="xs/medium" variant="primary">
        Featured
      </Text>
    </div>
  );
}
