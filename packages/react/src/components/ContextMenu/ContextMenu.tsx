import { useId, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { menu } from '@manti-ui/folds';
import { normalizeProps, useMachine } from '@zag-js/react';

import { cx } from '../../internal/props.js';
import {
  MenuProvider,
  createMenuNavigate,
  menuParts,
  useMenuPanelDismiss,
  useMenuSelection,
} from '../Menu/MenuParts.js';
import type { MenuNavigateDetails, MenuSize } from '../Menu/MenuParts.js';
import { MenuItems } from '../Menu/MenuItems.js';
import type { MenuGetItemProps, MenuItem } from '../Menu/MenuItems.js';

export interface ContextMenuProps {
  /** Region that opens the menu on right-click or long-press. */
  children: ReactNode;
  /** Declarative commands, groups, separators, options, and submenus. */
  items: MenuItem[];
  /**
   * Non-command content rendered inside the floating panel below `role="menu"`
   * (for example an inline theme `SegmentedControl`). Arrow keys and typeahead
   * skip the footer; Tab moves into it, interacting with it keeps the menu
   * open, and Escape or an outside press still closes the panel.
   */
  footer?: ReactNode;
  /** Row rhythm of the panel. Submenus inherit it. */
  size?: MenuSize;
  /** Called with the value of the selected command. */
  onSelect?: (value: string) => void;
  /**
   * Called when keyboard Enter activates a link item. Defaults to clicking the
   * anchor element so native links and router `Link` components navigate
   * normally.
   */
  navigate?: (details: MenuNavigateDetails) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean;
  /** Called whenever the open state changes. */
  onOpenChange?: (open: boolean) => void;
  id?: string;
  /** Class applied to the floating panel. */
  className?: string;
  contentProps?: Omit<HTMLAttributes<HTMLDivElement>, 'children'>;
  getItemProps?: MenuGetItemProps;
}

/**
 * A right-click (or long-press) context menu backed by the same Zag.js menu
 * machine as {@link Menu}, opened at the pointer via its context trigger. The
 * machine owns keyboard navigation, typeahead, positioning, and dismissal; this
 * adapter renders the translucent panel through a portal. It shares the `menu`
 * style scope and every part below the trigger with {@link Menu}, so its panel
 * matches the dropdown menu.
 *
 * Pass the target region as `children` and describe the menu with `items`.
 *
 * ```tsx
 * <ContextMenu items={[{ value: 'copy', label: 'Copy' }]} onSelect={run}>
 *   {region}
 * </ContextMenu>
 * ```
 */
export function ContextMenu({
  children,
  items,
  footer,
  size = 'md',
  onSelect,
  navigate,
  open,
  defaultOpen,
  onOpenChange,
  id,
  className,
  contentProps,
  getItemProps,
}: ContextMenuProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const selection = useMenuSelection();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const closeRef = useRef<() => void>(() => {});
  const { panelRef, footerRef, machineHandlers } = useMenuPanelDismiss(() =>
    closeRef.current(),
  );
  const service = useMachine(menu.machine, {
    id: baseId,
    open,
    defaultOpen,
    onOpenChange: onOpenChange
      ? (details) => onOpenChange(details.open)
      : undefined,
    navigate: createMenuNavigate(
      () => navigateRef.current,
      (value) => selection.emit(value, onSelectRef.current),
      () => closeRef.current(),
    ),
    ...machineHandlers,
  });
  const api = menu.connect(service, normalizeProps);
  closeRef.current = () => api.setOpen(false);

  return (
    <MenuProvider
      value={{
        api,
        service,
        size,
        registerItem: selection.registerItem,
        emitSelect: (value) => selection.emit(value, onSelect),
        navigate,
        closeRoot: () => api.setOpen(false),
        contentProps,
        contentClassName: cx(className),
        footer,
        panelRef,
        footerRef,
      }}
    >
      <menuParts.ContextTrigger>{children}</menuParts.ContextTrigger>
      <menuParts.Content>
        <MenuItems items={items} getItemProps={getItemProps} />
      </menuParts.Content>
    </MenuProvider>
  );
}
