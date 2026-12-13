// A consumer of the published packages. `scripts/check-consumer-types.mjs`
// type checks this file against each package's emitted `dist` types, once
// under NodeNext resolution and once under Bundler resolution. Import a named
// export from every typed entry in the packages' `exports` maps.
import {
  accentTokens,
  fontSize,
  mantiTokens,
  radixScales,
  type MantiAccentToken,
  type MantiRadixScale,
  type MantiVariant,
} from '@manti-ui/tokens';
import { mantiTokenContract } from '@manti-ui/styles';
import { shortcut, tabs } from '@manti-ui/folds';
import {
  Button,
  Heading,
  Text,
  type ButtonProps,
  type TextProps,
  type TextSize,
  type TextStyle,
} from '@manti-ui/react';
import { useShortcut, type ShortcutMap } from '@manti-ui/react/shortcut';
import { Oklava, type OklavaProps } from '@manti-ui/oklava';

const accentToken: MantiAccentToken = '--manti-accent-9';
const variant: MantiVariant = 'primary';
const scale: MantiRadixScale = 'violet';
const buttonProps: ButtonProps = { variant };
const displaySize: TextSize = '9xl/bold';
const textStyle: TextStyle = 'label';
const textProps: TextProps = { size: displaySize, textStyle };
const shortcuts: ShortcutMap = {};
const oklavaProps: OklavaProps = {};

export const consumed = [
  accentTokens[accentToken],
  fontSize['9xl'],
  mantiTokens,
  radixScales[scale].gray,
  mantiTokenContract,
  shortcut.createShortcuts,
  tabs.machine,
  Button,
  Heading,
  Text,
  useShortcut,
  Oklava,
  buttonProps,
  textProps,
  shortcuts,
  oklavaProps,
] as const;
