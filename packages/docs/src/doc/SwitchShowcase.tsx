import { useId } from 'react';
import { Button } from '@manti-ui/react';

import switchImage from '../assets/landing/switch.webp';
import type { PreviewTheme } from './LandingHero.js';

// All three cutouts share one image. Their paths and leaders use the original
// 1254 × 1254 coordinates so the edges stay registered at every viewport size.
const layers = [
  {
    name: 'Primitive',
    outline:
      'M198 916 L1030 727 Q1139 762 1137 849 L1136 890 Q1135 982 1029 1014 L434 1191 C260 1241 107 1180 110 1080 L110 1020 Q111 955 198 916Z',
    anchor: [570, 1006],
    leader: 'M570 1006 L755 1191 H865',
    label: [882, 1191],
  },
  {
    name: 'Semantic',
    outline:
      'M190 658 L1037 453 Q1143 484 1140 566 L1139 618 C1139 678 1084 723 1010 743 L405 918 C268 958 111 900 111 815 L111 765 Q110 703 190 658Z',
    anchor: [901, 623],
    leader: 'M901 623 L1021 743 H1121',
    label: [1139, 743],
  },
  {
    name: 'Component',
    outline:
      'M106 472 C106 391 169 324 272 290 L783 111 C967 29 1148 105 1147 251 L1145 309 C1144 378 1088 440 1010 471 L426 670 C274 722 107 656 106 515Z',
    anchor: [515, 357],
    leader: 'M515 357 L379 221 H284',
    label: [266, 221],
  },
] as const;

export function SwitchShowcase({
  theme,
  expanded,
}: {
  theme: PreviewTheme;
  expanded: boolean;
}) {
  const id = useId();
  return (
    <div
      className="docs-switch-stage"
      data-variant={theme}
      data-expanded={expanded}
    >
      <div className="docs-switch-travel">
        <div className="docs-switch-tilt">
          <svg
            viewBox="-30 0 1400 1254"
            role="img"
            aria-label={
              expanded
                ? 'Switch with three token layers: component, semantic and primitive'
                : 'Assembled switch'
            }
          >
            <defs>
              {/* The moving reflection is a flat pair of facets, clipped to each plate. */}
              <path
                id={id + 'glint'}
                d="M420 0h98L220 1254h-98ZM546 0h22L270 1254h-22Z"
              />
              {layers.map(({ name, outline }) => (
                <clipPath key={name} id={id + name}>
                  <path d={outline} />
                </clipPath>
              ))}
            </defs>
            <path
              className="docs-switch-registration"
              d="M13 89h18m-9-9v18M1301 89h18m-9-9v18M13 1170h18m-9-9v18M1301 1170h18m-9-9v18"
              stroke="currentColor"
            />
            <g className="docs-switch-object">
              {layers.map(({ name, anchor, leader, label }) => (
                <g className="docs-switch-layer" data-layer={name} key={name}>
                  <g clipPath={`url(#${id + name})`}>
                    <image href={switchImage} width="1254" height="1254" />
                    <use
                      className="docs-switch-glint"
                      href={`#${id}glint`}
                      x="-640"
                      pointerEvents="none"
                    />
                  </g>
                  <g className="docs-switch-caption">
                    <path
                      d={leader}
                      pathLength="1"
                      fill="none"
                      stroke="currentColor"
                    />
                    <circle
                      cx={anchor[0]}
                      cy={anchor[1]}
                      r="14"
                      stroke="currentColor"
                    />
                    <circle
                      cx={anchor[0]}
                      cy={anchor[1]}
                      r="5"
                      fill="currentColor"
                    />
                    <text
                      x={label[0]}
                      y={label[1]}
                      textAnchor={name === 'Component' ? 'end' : 'start'}
                      dominantBaseline="middle"
                      fill="currentColor"
                    >
                      {name}
                    </text>
                  </g>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>
      <Button
        appearance="outline"
        size="lg"
        iconOnly
        className="docs-switch-replay"
        aria-label="Replay animation"
        title="Replay animation"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 10a9 9 0 1 1 2.5 8.2M3 4v6h6" />
        </svg>
      </Button>
    </div>
  );
}
