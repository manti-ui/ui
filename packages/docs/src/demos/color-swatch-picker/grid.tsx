import { ColorSwatchPicker } from '@manti-ui/react';

const palette = [
  { color: '#dc2626' },
  { color: '#ea580c' },
  { color: '#d97706' },
  { color: '#65a30d' },
  { color: '#16a34a' },
  { color: '#0d9488' },
  { color: '#0284c7' },
  { color: '#2563eb' },
  { color: '#7c3aed' },
  { color: '#c026d3' },
  { color: '#db2777' },
  { color: '#475569' },
];

export default function ColorSwatchPickerGrid() {
  return (
    <div className="color-swatch-picker-group">
      <ColorSwatchPicker
        items={palette}
        columns={4}
        size="sm"
        defaultValue="#dc2626"
        label="Small (4 columns)"
      />
      <ColorSwatchPicker
        items={palette}
        columns={6}
        size="md"
        defaultValue="#2563eb"
        label="Medium (6 columns)"
      />
      <ColorSwatchPicker
        items={palette.slice(0, 6)}
        columns={3}
        size="lg"
        defaultValue="#16a34a"
        label="Large (3 columns)"
      />
      <ColorSwatchPicker
        items={palette.slice(0, 6)}
        columns={3}
        size="md"
        defaultValue="#7c3aed"
        disabled
        label="Disabled"
      />
    </div>
  );
}
