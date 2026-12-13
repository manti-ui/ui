import { Code, ColorSwatch } from '@manti-ui/react';

const swatches = [
  { color: '#1d4ed8', label: '#1d4ed8' },
  { color: 'rgba(220, 38, 38, 0.45)', label: 'rgba(220, 38, 38, 0.45)' },
  { color: 'transparent', label: 'transparent' },
  { color: 'hsl(152, 68%, 38%)', label: 'hsl(152, 68%, 38%)' },
  { color: 'oklch(68% 0.19 35)', label: 'oklch(68% 0.19 35)' },
  { color: '#ffffff', label: '#ffffff' },
  {
    color: 'var(--manti-tomato-9)',
    colorName: 'Manti tomato',
    label: 'var(--manti-tomato-9)',
  },
];

export default function ColorSwatchBasic() {
  return (
    <div className="color-swatch-row">
      {swatches.map((swatch) => (
        <div key={swatch.label} className="color-swatch-item">
          <ColorSwatch color={swatch.color} colorName={swatch.colorName} />
          <Code size="sm">{swatch.label}</Code>
        </div>
      ))}
    </div>
  );
}
