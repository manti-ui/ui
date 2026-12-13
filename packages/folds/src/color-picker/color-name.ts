/*
 * Copyright 2020 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

/*
 * Modified for Manti UI: ported from React Aria's `Color#getColorName` and
 * `Color#getOklchHue` in `packages/react-stately/src/color/Color.ts`
 * (adobe/react-spectrum @ 82959b6a). Changes: a free function over Manti's
 * OKLCH helpers instead of a `Color` method, the en-US strings of
 * `@react-stately/color` inlined in their word order instead of a locale
 * lookup, and hue normalized into [0, 360) so a valid color never throws.
 */

import { parseColorValue } from './oklch.js';
import type { OklchColor } from './oklch.js';

// Lightness threshold between orange and brown.
const ORANGE_LIGHTNESS_THRESHOLD = 0.68;
// Lightness threshold between pure yellow and "yellow green".
const YELLOW_GREEN_LIGHTNESS_THRESHOLD = 0.85;
// The maximum lightness considered to be "dark".
const MAX_DARK_LIGHTNESS = 0.55;
// The chroma threshold between gray and color.
const GRAY_THRESHOLD = 0.001;
const OKLCH_HUES: readonly (readonly [number, string])[] = [
  [0, 'pink'],
  [15, 'red'],
  [48, 'orange'],
  [94, 'yellow'],
  [135, 'green'],
  [175, 'cyan'],
  [264, 'blue'],
  [284, 'purple'],
  [320, 'magenta'],
  [349, 'pink'],
];

const percentFormatter = new Intl.NumberFormat('en-US', { style: 'percent' });

const normalizeHue = (hue: number) => {
  const wrapped = ((hue % 360) + 360) % 360;
  return Number.isFinite(wrapped) ? wrapped : 0;
};

function getOklchHue(l: number, c: number, h: number): [string, number] {
  if (c < GRAY_THRESHOLD) return ['gray', l];

  for (let i = 0; i < OKLCH_HUES.length; i++) {
    const [hue, bandName] = OKLCH_HUES[i];
    const [nextHue, nextHueName] = OKLCH_HUES[i + 1] ?? [360, 'pink'];
    if (h >= hue && h < nextHue) {
      let hueName = bandName;
      // Split orange hue into brown/orange depending on lightness.
      if (hueName === 'orange') {
        if (l < ORANGE_LIGHTNESS_THRESHOLD) {
          hueName = 'brown';
        } else {
          // Adjust lightness.
          l = l - ORANGE_LIGHTNESS_THRESHOLD + MAX_DARK_LIGHTNESS;
        }
      }

      // If the hue is at least halfway to the next hue, add the next hue name as well.
      if (h > hue + (nextHue - hue) / 2 && hueName !== nextHueName) {
        hueName = `${hueName} ${nextHueName}`;
      } else if (hueName === 'yellow' && l < YELLOW_GREEN_LIGHTNESS_THRESHOLD) {
        // Yellow shifts toward green at lower lightnesses.
        hueName = 'yellow green';
      }

      return [hueName, l];
    }
  }

  return ['gray', l];
}

/**
 * Describe a color in plain English words, the way React Aria's
 * `Color#getColorName('en-US')` does: lightness, chroma, and hue, plus how
 * transparent it is (for example `"dark vibrant blue"` or
 * `"vibrant red, 80% transparent"`).
 */
export function getColorName(color: string | OklchColor): string {
  // OKLCH has perceptually uniform lightness across all hues.
  const value = typeof color === 'string' ? parseColorValue(color) : color;
  const c = value.chroma;
  const h = normalizeHue(value.hue);

  if (value.lightness > 0.999) return 'white';
  if (value.lightness < 0.001) return 'black';

  const [hue, l] = getOklchHue(value.lightness, c, h);

  let lightness = '';
  let chroma = '';
  if (c <= 0.1 && c >= GRAY_THRESHOLD) {
    chroma = l >= 0.7 ? 'pale' : 'grayish';
  } else if (c >= 0.15) {
    chroma = 'vibrant';
  }

  if (l < 0.3) {
    lightness = 'very dark';
  } else if (l < MAX_DARK_LIGHTNESS) {
    lightness = 'dark';
  } else if (l < 0.7) {
    // none
  } else if (l < 0.85) {
    lightness = 'light';
  } else {
    lightness = 'very light';
  }

  const name = `${lightness} ${chroma} ${hue}`;
  const described =
    value.alpha < 1
      ? `${name}, ${percentFormatter.format(1 - value.alpha)} transparent`
      : name;
  return described.replace(/\s+/g, ' ').trim();
}
