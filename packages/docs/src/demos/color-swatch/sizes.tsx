import { ColorSwatch, Text } from '@manti-ui/react';

export default function ColorSwatchSizes() {
  return (
    <div className="color-swatch-stack">
      <div className="color-swatch-row">
        <div className="color-swatch-item">
          <ColorSwatch color="#1d4ed8" size="sm" />
          <Text as="span" size="sm" emphasis="muted">
            sm
          </Text>
        </div>
        <div className="color-swatch-item">
          <ColorSwatch color="#1d4ed8" size="md" />
          <Text as="span" size="sm" emphasis="muted">
            md
          </Text>
        </div>
        <div className="color-swatch-item">
          <ColorSwatch color="#1d4ed8" size="lg" />
          <Text as="span" size="sm" emphasis="muted">
            lg
          </Text>
        </div>
      </div>

      <div className="color-swatch-row">
        <div className="color-swatch-item">
          <ColorSwatch color="#dc2626" colorName="Fire truck red" />
          <Text as="span" size="sm" emphasis="muted">
            colorName: “Fire truck red”
          </Text>
        </div>
        <div className="color-swatch-item">
          <ColorSwatch color="#1d4ed8" aria-label="Background color" />
          <Text as="span" size="sm" emphasis="muted">
            aria-label: “Background color, dark vibrant blue”
          </Text>
        </div>
      </div>
    </div>
  );
}
