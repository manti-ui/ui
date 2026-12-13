import { useState } from 'react';
import { Code, ColorSwatch, ColorSwatchPicker, Text } from '@manti-ui/react';

const items = [
  { color: '#dc2626', colorName: 'Crimson red' },
  { color: '#ea580c', colorName: 'Tangerine' },
  { color: '#d97706', colorName: 'Amber gold' },
  { color: '#16a34a', colorName: 'Emerald' },
  { color: '#0d9488', colorName: 'Teal' },
  { color: '#2563eb', colorName: 'Royal blue' },
  { color: '#7c3aed', colorName: 'Electric violet' },
  { color: '#c026d3', colorName: 'Orchid' },
  { color: '#db2777', colorName: 'Rose' },
  { color: '#ffffff', colorName: 'Pure white' },
  { color: '#475569', colorName: 'Slate' },
  { color: '#111111', colorName: 'Obsidian' },
];

export default function ColorSwatchPickerBasic() {
  const [value, setValue] = useState<string | null>('#2563eb');
  const selected = items.find((item) => item.color === value);

  return (
    <div className="color-swatch-picker-stack">
      <ColorSwatchPicker
        items={items}
        columns={6}
        value={value}
        onValueChange={setValue}
        label="Accent color"
      />
      <div className="color-swatch-picker-readout">
        {selected ? (
          <>
            <ColorSwatch
              color={selected.color}
              colorName={selected.colorName}
              size="sm"
            />
            <Text as="span" size="sm" emphasis="muted">
              {selected.colorName}
            </Text>
            <Code size="sm">{selected.color}</Code>
          </>
        ) : (
          <Text as="span" size="sm" emphasis="muted">
            No color selected
          </Text>
        )}
      </div>
    </div>
  );
}
