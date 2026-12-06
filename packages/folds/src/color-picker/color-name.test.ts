import { describe, expect, it } from 'vitest';

import { getColorName } from './color-name.js';
import { formatOklchValue, parseColorValue } from './oklch.js';

/**
 * React Aria's own en-US expectations, copied verbatim from
 * `packages/react-stately/test/color/Color.test.tsx` (`#getColorName`,
 * adobe/react-spectrum @ 82959b6a).
 */
const REACT_ARIA_EN_US: readonly (readonly [string, string])[] = [
  ['hsl(30, 0%, 22.5%)', 'dark gray'],
  ['hsl(30, 50%, 100%)', 'white'],
  ['hsl(30, 100%, 0%)', 'black'],
  ['#E78B8B', 'light red'],
  ['#E7E7B8', 'very light pale yellow'],
  ['hsl(30, 39%, 25%)', 'dark grayish brown'],
  ['hsl(30, 100%, 50%)', 'vibrant orange'],
  ['hsl(30, 100%, 80%)', 'light pale orange'],
  ['hsb(200, 60%, 62%)', 'grayish cyan blue'],
  ['hsb(0, 100%, 100%)', 'vibrant red'],
  ['hsba(0, 100%, 100%, 0.2)', 'vibrant red, 80% transparent'],
  // Based on the CSS named colors.
  ['#FFFF00', 'very light vibrant yellow'], // yellow
  ['#800080', 'dark vibrant magenta'], // purple
  ['#FF0000', 'vibrant red'], // red
  ['#800000', 'dark vibrant red'], // maroon
  ['#FF00FF', 'light vibrant magenta'], // fuchsia
  ['#008000', 'dark vibrant green'], // green
  ['#00FF00', 'very light vibrant green'], // lime
  ['#808000', 'yellow green'], // olive
  ['#000080', 'very dark vibrant blue'], // navy
  ['#0000FF', 'dark vibrant blue'], // blue
  ['#008080', 'dark grayish cyan'], // teal
  ['#00FFFF', 'very light vibrant cyan'], // aqua
  ['#faebd7', 'light pale orange yellow'], // antiquewhite
  ['#7fffd4', 'very light green cyan'], // aquamarine
  ['#8a2be2', 'dark vibrant purple'], // blueviolet
  ['#a52a2a', 'dark vibrant red'], // brown, though it reads as red
  ['#5f9ea0', 'grayish cyan'], // cadetblue
  ['#7fff00', 'very light vibrant green'], // chartreuse
  ['#d2691e', 'vibrant brown'], // chocolate
  ['#ff7f50', 'light vibrant red orange'], // coral
  ['#6495ed', 'cyan blue'], // cornflowerblue
  ['#dc143c', 'vibrant red'], // crimson
  ['#00ffff', 'very light vibrant cyan'], // cyan
  ['#00008b', 'very dark vibrant blue'], // darkblue
  ['#008b8b', 'grayish cyan'], // darkcyan
  ['#b8860b', 'brown yellow'], // darkgoldenrod
  ['#a9a9a9', 'light gray'], // darkgray, lighter than gray
  ['#006400', 'dark green'], // darkgreen
  ['#bdb76b', 'light pale yellow green'], // darkkhaki
  ['#8b008b', 'dark vibrant magenta'], // darkmagenta
  ['#556b2f', 'dark grayish yellow green'], // darkolivegreen
  ['#ff8c00', 'vibrant orange'], // darkorange
  ['#9932cc', 'dark vibrant purple magenta'], // darkorchid
  ['#8b0000', 'dark vibrant red'], // darkred
  ['#e9967a', 'light red orange'], // darksalmon
  ['#8fbc8f', 'light pale green'], // darkseagreen
  ['#483d8b', 'dark purple'], // darkslateblue
  ['#2f4f4f', 'dark grayish cyan'], // darkslategray
  ['#00ced1', 'light cyan'], // darkturquoise
  ['#ff1493', 'vibrant pink'], // deeppink
  ['#00bfff', 'light vibrant cyan blue'], // deepskyblue
  ['#696969', 'dark gray'], // dimgray
  ['#1e90ff', 'vibrant cyan blue'], // dodgerblue
  ['#b22222', 'dark vibrant red'], // firebrick
  ['#228b22', 'vibrant green'], // forestgreen
  ['#ffd700', 'very light vibrant yellow'], // gold
  ['#daa520', 'orange yellow'], // goldenrod
  ['#808080', 'gray'], // gray
  ['#adff2f', 'very light vibrant yellow green'], // greenyellow
  ['#ff69b4', 'light vibrant pink'], // hotpink
  ['#cd5c5c', 'red'], // indianred
  ['#4b0082', 'dark vibrant purple'], // indigo
  ['#f0e68c', 'very light yellow'], // khaki
  ['#e6e6fa', 'very light pale purple'], // lavender
  ['#7cfc00', 'very light vibrant green'], // lawngreen
  ['#90ee90', 'very light vibrant green'], // lightgreen
  ['#ffa07a', 'light red orange'], // lightsalmon
  ['#778899', 'grayish cyan blue'], // lightslategray
  ['#32cd32', 'light vibrant green'], // limegreen
  ['#0000cd', 'dark vibrant blue'], // mediumblue
  ['#9370db', 'vibrant purple'], // mediumpurple
  ['#00fa9a', 'very light vibrant green cyan'], // mediumspringgreen
  ['#48d1cc', 'light cyan'], // mediumturquoise
  ['#c71585', 'vibrant pink'], // mediumvioletred
  ['#191970', 'very dark blue'], // midnightblue
  ['#ffe4b5', 'light pale orange yellow'], // moccasin
  ['#6b8e23', 'yellow green'], // olivedrab
  ['#ffa500', 'vibrant orange'], // orange
  ['#ff4500', 'vibrant red orange'], // orangered
  ['#98fb98', 'very light vibrant green'], // palegreen
  ['#afeeee', 'very light pale cyan'], // paleturquoise
  ['#ffefd5', 'light pale orange yellow'], // papayawhip
  ['#cd853f', 'brown'], // peru
  ['#4169e1', 'vibrant blue'], // royalblue
  ['#8b4513', 'dark brown'], // saddlebrown
  ['#f4a460', 'orange'], // sandybrown
  ['#6a5acd', 'dark vibrant purple'], // slateblue
  ['#ff6347', 'vibrant red orange'], // tomato
  ['#d2b48c', 'grayish orange yellow'], // tan
  ['#ee82ee', 'light vibrant magenta'], // violet
  ['#9acd32', 'light vibrant yellow green'], // yellowgreen
];

describe('getColorName', () => {
  it.each(REACT_ARIA_EN_US)('names %s as "%s"', (color, name) => {
    expect(getColorName(color)).toBe(name);
  });

  it('covers every hue band plus white, black, grays, pale and dark tints', () => {
    const words = new Set(
      REACT_ARIA_EN_US.flatMap(([, name]) => name.split(/[ ,]+/)),
    );
    for (const word of [
      'pink',
      'red',
      'orange',
      'brown',
      'yellow',
      'green',
      'cyan',
      'blue',
      'purple',
      'magenta',
      'white',
      'black',
      'gray',
      'pale',
      'dark',
    ]) {
      expect(words).toContain(word);
    }
  });

  it('accepts an OklchColor as well as a string', () => {
    for (const [color, name] of REACT_ARIA_EN_US) {
      expect(getColorName(parseColorValue(color))).toBe(name);
    }
  });

  it('accepts every string format parseColorValue parses', () => {
    const navy = parseColorValue('#000080');
    expect(getColorName('rgb(0, 0, 128)')).toBe('very dark vibrant blue');
    expect(getColorName('rgba(0, 0, 128, 1)')).toBe('very dark vibrant blue');
    expect(getColorName('hsl(240, 100%, 25.1%)')).toBe(
      'very dark vibrant blue',
    );
    expect(getColorName(formatOklchValue(navy))).toBe('very dark vibrant blue');
    expect(getColorName('oklch(62.8% 0.2577 29.23 / 50%)')).toBe(
      'vibrant red, 50% transparent',
    );
  });

  it('never throws on a valid color', () => {
    const edges = [
      { lightness: 0.6, chroma: 0.2, hue: 360, alpha: 1 },
      { lightness: 0.6, chroma: 0.2, hue: -30, alpha: 1 },
      { lightness: 0.6, chroma: 0.2, hue: 720.5, alpha: 1 },
      { lightness: 1, chroma: 0, hue: 0, alpha: 0 },
      { lightness: 0, chroma: 0.4, hue: 359.99, alpha: 0.5 },
      { lightness: 0.5, chroma: 0.4, hue: 348.999, alpha: 1 },
    ];
    for (const edge of edges) {
      expect(() => getColorName(edge)).not.toThrow();
    }
    expect(getColorName(edges[0])).toBe(getColorName({ ...edges[0], hue: 0 }));

    for (let hue = 0; hue <= 360; hue += 0.5) {
      for (const lightness of [0.0005, 0.2, 0.5, 0.75, 0.9, 0.9995]) {
        for (const chroma of [0, 0.0005, 0.05, 0.12, 0.3]) {
          const name = getColorName({ lightness, chroma, hue, alpha: 1 });
          expect(name).toMatch(/^[a-z]+( [a-z]+)*$/);
        }
      }
    }
  });
});
