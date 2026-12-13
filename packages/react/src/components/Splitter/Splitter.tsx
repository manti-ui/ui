import { useId } from 'react';
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { splitter } from '@manti-ui/folds';
import { mergeProps, normalizeProps, useMachine } from '@zag-js/react';

import { cx } from '../../internal/props.js';
import type { WithDataAttributes } from '../../internal/props.js';

export interface SplitterPanel {
  id: string;
  content: ReactNode;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
}

/** Props merged onto a splitter resize trigger element. */
export type SplitterTriggerProps = WithDataAttributes<
  HTMLAttributes<HTMLDivElement>
> & { ref?: Ref<HTMLDivElement> };

export interface SplitterProps {
  /** The resizable panels, in order. */
  panels: SplitterPanel[];
  /** Layout direction. */
  orientation?: 'horizontal' | 'vertical';
  /** Controlled panel sizes (percentages). */
  size?: number[];
  /** Initial panel sizes for uncontrolled usage. */
  defaultSize?: number[];
  /** Called while resizing. */
  onResize?: (size: number[]) => void;
  /**
   * Returns extra props merged onto each resize trigger (such as `tabIndex`,
   * `ref`, `aria-label`, or event handlers). Called with the
   * `"<before>:<after>"` trigger id. Consumer attributes override Zag's
   * defaults while event handlers are chained.
   */
  getTriggerProps?: (id: string) => SplitterTriggerProps | undefined;
  id?: string;
  className?: string;
}

/** A resizable split layout backed by the Zag.js splitter machine. */
export function Splitter({
  panels,
  orientation = 'horizontal',
  size,
  defaultSize,
  onResize,
  getTriggerProps,
  id,
  className,
}: SplitterProps) {
  const autoId = useId();
  const service = useMachine(splitter.machine, {
    id: id ?? autoId,
    orientation,
    panels: panels.map(({ id: panelId, minSize, maxSize, collapsible }) => ({
      id: panelId,
      minSize,
      maxSize,
      collapsible,
    })),
    size,
    defaultSize,
    onResize: onResize ? (details) => onResize(details.size) : undefined,
  });
  const api = splitter.connect(service, normalizeProps);

  return (
    <div {...api.getRootProps()} className={cx(className)}>
      {panels.map((panel, index) => {
        const nextPanel = panels[index + 1];
        const triggerId = nextPanel
          ? (`${panel.id}:${nextPanel.id}` as const)
          : null;
        const { ref: triggerRef, ...extraTriggerProps } =
          (triggerId != null ? getTriggerProps?.(triggerId) : undefined) ?? {};
        return (
          <div key={panel.id} style={{ display: 'contents' }}>
            <div {...api.getPanelProps({ id: panel.id })}>{panel.content}</div>
            {triggerId != null && (
              <div
                {...mergeProps(
                  api.getResizeTriggerProps({ id: triggerId }),
                  extraTriggerProps,
                )}
                ref={triggerRef}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
