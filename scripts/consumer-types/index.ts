// A consumer of the published packages. `scripts/check-consumer-types.mjs`
// type checks this file against each package's emitted `dist` types, once
// under NodeNext resolution and once under Bundler resolution. Import a named
// export from every typed entry in the packages' `exports` maps.
import {
  accentTokens,
  mantiTokens,
  radixScales,
  type MantiAccentToken,
  type MantiRadixScale,
  type MantiVariant,
} from '@manti-ui/tokens';
import { mantiTokenContract } from '@manti-ui/styles';
import { shortcut, tabs } from '@manti-ui/folds';
import { table } from '@manti-ui/folds/table';
import { Button, type ButtonProps } from '@manti-ui/react';
import {
  DataTable,
  type DataTableColumn,
  type DataTableProps,
  type DataTableRowComponentProps,
  type DataTableSize,
} from '@manti-ui/react/data-table';
import { useShortcut, type ShortcutMap } from '@manti-ui/react/shortcut';
import { Oklava, type OklavaProps } from '@manti-ui/oklava';

const accentToken: MantiAccentToken = '--manti-accent-9';
const variant: MantiVariant = 'primary';
const scale: MantiRadixScale = 'violet';
const buttonProps: ButtonProps = { variant };
const tableSize: DataTableSize = 'md';
const tableColumn: DataTableColumn<{ id: string }> = {
  accessorKey: 'id',
  header: 'ID',
  meta: { align: 'end' },
};
const tableProps: DataTableProps<{ id: string }> = {
  columns: [tableColumn],
  data: [{ id: '1' }],
  size: tableSize,
};
const rowComponentProps: DataTableRowComponentProps<{ id: string }> | null =
  null;
const tableSorting: table.SortingState = [];
const shortcuts: ShortcutMap = {};
const oklavaProps: OklavaProps = {};

export const consumed = [
  accentTokens[accentToken],
  mantiTokens,
  radixScales[scale].gray,
  mantiTokenContract,
  shortcut.createShortcuts,
  tabs.machine,
  table.getCoreRowModel,
  tableSorting,
  Button,
  DataTable,
  tableProps,
  rowComponentProps,
  useShortcut,
  Oklava,
  buttonProps,
  shortcuts,
  oklavaProps,
] as const;
