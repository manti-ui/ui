import { Combobox } from '@manti-ui/react';
import type { ComboboxGroup, ComboboxItem } from '@manti-ui/react';

const groups: ComboboxGroup[] = [
  { value: 'area', label: 'Area' },
  { value: 'labels', label: 'Labels' },
];

const items: ComboboxItem[] = [
  { value: 'area:pipeline', label: 'pipeline', group: 'area' },
  { value: 'area:window', label: 'window', group: 'area' },
  { value: 'area:styles', label: 'styles', group: 'area' },
  { value: 'flaky', label: 'flaky', group: 'labels' },
  { value: 'regression', label: 'regression', group: 'labels' },
  { value: 'good-first-issue', label: 'good first issue', group: 'labels' },
];

export default function ComboboxGrouped() {
  return (
    <div className="combobox-field">
      <Combobox
        items={items}
        groups={groups}
        label="Ticket labels"
        placeholder="Filter labels…"
        multiple
        defaultValue={['area:pipeline', 'flaky']}
      />
    </div>
  );
}
