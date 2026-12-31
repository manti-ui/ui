import type { ReactNode } from 'react';

// Project a square grid onto the same plane for all three tiers. Keeping the
// artwork in local coordinates lets the plates move without distorting it.
const plane = 'matrix(1 .5 -1 .5 0 0)';
const slots = Array.from({ length: 7 }, (_, i) => (i - 3) * 28);
const sides = [0, 90, 180, 270];

function Palette() {
  return (
    <g transform={plane}>
      {slots.map((x) =>
        slots.map((y) => (
          <rect
            className="docs-token-sample"
            key={x + ',' + y}
            x={x - 11}
            y={y - 11}
            rx="5"
            width="22"
            height="22"
            data-band={Math.max(Math.abs(x), Math.abs(y)) / 28}
          />
        )),
      )}
    </g>
  );
}

function Circuit() {
  return (
    <g transform={plane} className="docs-token-circuit">
      {sides.map((angle) => (
        <g key={angle} transform={'rotate(' + angle + ')'}>
          <path d="M-30 -39V-51L-63 -84H-86M-15 -39V-57L-46 -88M0 -39V-96M15 -39V-70L33 -88M30 -39V-53L56 -79V-94" />
          <path
            className="docs-token-pulse"
            pathLength="1"
            d="M-86 -84H-63L-30 -51V-39M0 -96V-39M33 -88L15 -70V-39"
          />
          <circle cx="-86" cy="-84" r="4" />
          <circle cx="-46" cy="-88" r="3" />
          <circle cy="-96" r="3" />
          <circle cx="33" cy="-88" r="4" />
          <circle cx="56" cy="-94" r="3" />
        </g>
      ))}
      <rect x="-39" y="-39" width="78" height="78" rx="12" />
      <rect x="-30" y="-30" width="60" height="60" rx="8" />
      <circle r="17" />
    </g>
  );
}

function Cap() {
  return (
    <g transform={plane} className="docs-token-cap">
      {sides.map((angle) => (
        <g key={angle} transform={'rotate(' + angle + ')'}>
          <path d="M-86 -91H-96V-81 M-96 -91L-81 -76" />
          {slots.map((x) => (
            <path key={x} d={'M' + x + ' -100v6'} />
          ))}
        </g>
      ))}
      <rect x="-82" y="-82" width="164" height="164" rx="27" />
      <rect x="-75" y="-75" width="150" height="150" rx="22" />
      <image href="/manti-white.svg" x="-79" y="-79" width="158" height="158" />
    </g>
  );
}

function Plate({
  tier,
  y,
  children,
}: {
  tier: string;
  y: number;
  children: ReactNode;
}) {
  return (
    <g transform={'translate(0 ' + y + ')'}>
      <g className="docs-token-plate" data-tier={tier}>
        <g className="docs-token-lift">
          <use
            className="docs-token-perimeter"
            href="#token-plane"
            transform="scale(1.12)"
          />
          <path
            className="docs-token-edge"
            d="M-209 0V18Q-209 24.5 -196 31L-26 116Q0 129 26 116L196 31Q209 24.5 209 18V0Z"
          />
          <path
            className="docs-token-seam"
            d="M-209 10Q-209 16.5 -196 23L-26 108Q0 121 26 108L196 23Q209 16.5 209 10"
          />
          <use className="docs-token-face" href="#token-plane" />
          {children}
        </g>
      </g>
    </g>
  );
}

export function TokenStack() {
  return (
    <svg
      className="docs-token-stack"
      viewBox="-324 -296 648 600"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <defs>
        <rect
          id="token-plane"
          transform={plane}
          x="-111"
          y="-111"
          width="222"
          height="222"
          rx="26"
        />
        <pattern
          id="token-dot-grid"
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <circle className="docs-token-dot" cx="9" cy="9" r="1" />
        </pattern>
      </defs>
      <rect
        x="-306"
        y="-270"
        width="612"
        height="540"
        fill="url(#token-dot-grid)"
      />
      <g className="docs-token-guides">
        <path d="M-312 -270h12m-6 -6v12 M300 -270h12m-6 -6v12 M-312 270h12m-6 -6v12 M300 270h12m-6 -6v12" />
        <path
          strokeDasharray="3 7"
          d="M-235 -217V218 M235 -217V218 M0 -285V286 M-306 -152L306 154 M-306 154L306 -152"
        />
        {[-148, 0, 148].map((y) => (
          <g key={y} transform={'translate(0 ' + y + ')'}>
            <use href="#token-plane" transform="scale(1.28)" />
            <path d="M-300 0h36M264 0h36" />
            <circle cx="-235" r="4" />
            <circle cx="235" r="4" />
          </g>
        ))}
      </g>
      <Plate tier="primitive" y={148}>
        <Palette />
      </Plate>
      <Plate tier="semantic" y={0}>
        <Circuit />
      </Plate>
      <Plate tier="component" y={-148}>
        <Cap />
      </Plate>
    </svg>
  );
}
