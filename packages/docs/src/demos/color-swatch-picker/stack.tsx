import { ColorSwatchPicker, Text } from '@manti-ui/react';

const brandItems = [
  { color: '#dc2626', colorName: 'Fire truck' },
  { color: '#ea580c', colorName: 'Sunset' },
  { color: '#2563eb', colorName: 'Ocean' },
  { color: '#16a34a', colorName: 'Fern' },
  { color: '#7c3aed', colorName: 'Plum' },
];

export default function ColorSwatchPickerStack() {
  return (
    <div className="color-swatch-picker-group">
      <ColorSwatchPicker
        items={brandItems}
        layout="stack"
        orientation="horizontal"
        defaultValue="#ea580c"
        label="Horizontal stack"
      />
      <div className="color-swatch-picker-stack">
        <Text as="span" size="sm/medium">
          Vertical stack
        </Text>
        <ColorSwatchPicker
          items={brandItems.slice(0, 4)}
          layout="stack"
          orientation="vertical"
          defaultValue="#2563eb"
          aria-label="Vertical stack"
        />
      </div>
    </div>
  );
}
