/**
 * Internal render parts shared by {@link Menu} and {@link ContextMenu}. Public
 * components accept a declarative item model; these adapters keep the Zag.js
 * machine wiring and DOM anatomy in one place.
 *
 * A root publishes its connected machine through `MenuContext`; every part
 * reads the machine from there rather than threading it through every recursive
 * menu level.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
} from 'react';
import type {
  ComponentPropsWithoutRef,
  ElementType,
  FocusEvent as ReactFocusEvent,
  HTMLAttributeAnchorTarget,
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  MouseEventHandler,
  MutableRefObject,
  ReactNode,
} from 'react';
import type { menu } from '@manti-ui/folds';
import { mergeProps } from '@zag-js/react';
import type { PropTypes } from '@zag-js/react';

import { Portal } from '../../internal/Portal.js';
import type { PolymorphicProps } from '../../internal/polymorphic.js';
import { cx } from '../../internal/props.js';
import type {
  DataAttributes,
  WithDataAttributes,
} from '../../internal/props.js';
import { CheckIcon } from '../../internal/icons.js';
import type { MenuItem } from './MenuItems.js';

export type MenuApi = menu.Api<PropTypes>;

/** Details passed to `navigate` when keyboard Enter activates a link item. */
export type MenuNavigateDetails = menu.NavigateDetails;

/** Semantic visual tone of a command, exposed as `data-tone` / `data-variant`. */
export type MenuTone = 'default' | 'danger';

/** Row rhythm of the menu panel, shared with every other sized control. */
export type MenuSize = 'sm' | 'md' | 'lg';

/** Props accepted by a command's root element. */
export type MenuItemRootProps<
  TElement extends ElementType | undefined = undefined,
> = WithDataAttributes<
  Omit<
    TElement extends ElementType
      ? ComponentPropsWithoutRef<TElement>
      : HTMLAttributes<HTMLElement>,
    'children' | 'onSelect'
  >
>;

type MenuSelectHandler = (value: string) => void;

interface MenuContextValue {
  api: MenuApi;
  service: menu.Service;
  /** Whether this machine renders a submenu rather than the root menu. */
  nested?: boolean;
  /** Size of the panel; submenus inherit it from their parent menu. */
  size?: MenuSize;
  /**
   * Subscribe a command's own `onSelect` to the menu's selection event.
   * Returns an unsubscribe function.
   */
  registerItem: (value: string, handler: MenuSelectHandler) => () => void;
  /** Report a command as selected. */
  emitSelect: (value: string) => void;
  /** Custom navigation handler for keyboard-activated link items. */
  navigate?: (details: MenuNavigateDetails) => void;
  /** Close the root menu (used after custom keyboard navigation on a link item). */
  closeRoot: () => void;
  /** Defaults merged onto the root menu content. */
  contentProps?: Omit<HTMLAttributes<HTMLDivElement>, 'children'>;
  contentClassName?: string;
  /** Optional non-command footer rendered inside the floating panel outside `role="menu"`. */
  footer?: ReactNode;
  /** Ref to the floating panel wrapper when `footer` is rendered. */
  panelRef?: MutableRefObject<HTMLDivElement | null>;
  /** Ref to the `role="menu"` list container (either `content` or `list`). */
  listRef?: MutableRefObject<HTMLDivElement | null>;
  /** Ref to the footer container when `footer` is rendered. */
  footerRef?: MutableRefObject<HTMLDivElement | null>;
}

const MenuContext = createContext<MenuContextValue | null>(null);

export const MenuProvider = MenuContext.Provider;

export function useMenuContext(part: string): MenuContextValue {
  const context = useContext(MenuContext);
  if (context == null) {
    throw new Error(
      `${part} must be rendered inside a <Menu> or <ContextMenu>.`,
    );
  }
  return context;
}

/**
 * Fans one selection out to the root's `onSelect` and to the selected command's
 * own handler.
 *
 * Selection is reported from the activated command rather than from the
 * machine's `onSelect`: the machine reports whatever it has *highlighted*, which
 * a synthetic or assistive click never sets. Every activation path ends in a
 * click on the command — the machine turns Enter and typeahead into a real
 * `click()` on the highlighted element — so the command's own click handler
 * sees them all exactly once.
 */
export function useMenuSelection() {
  const handlers = useRef(new Map<string, MenuSelectHandler>());

  const registerItem = useCallback(
    (value: string, handler: MenuSelectHandler) => {
      handlers.current.set(value, handler);
      return () => {
        if (handlers.current.get(value) === handler) {
          handlers.current.delete(value);
        }
      };
    },
    [],
  );

  const emit = useCallback((value: string, onSelect?: MenuSelectHandler) => {
    onSelect?.(value);
    handlers.current.get(value)?.(value);
  }, []);

  return { registerItem, emit };
}

/**
 * Builds the Zag `navigate` handler shared by `Menu`, `ContextMenu`, and
 * recursive submenus.
 *
 * Zag's built-in `clickIfLink` dispatches a non-bubbling `MouseEvent('click')`,
 * which React's root delegation never sees — skipping router `<Link>` click
 * handlers, `onSelect`, and `ITEM_CLICK` menu closing on Enter. Calling
 * `node.click()` dispatches a real bubbling click so native anchors and router
 * links follow the same path as a pointer click. When a caller passes a custom
 * `navigate` handler that does not click the node itself, still emit selection
 * and close the root menu.
 */
export function createMenuNavigate(
  getNavigate: () => ((details: MenuNavigateDetails) => void) | undefined,
  emitSelect: (value: string) => void,
  closeRoot: () => void,
): (details: MenuNavigateDetails) => void {
  return (details) => {
    const customNavigate = getNavigate();
    if (!customNavigate) {
      queueMicrotask(() => details.node.click());
      return;
    }
    let clicked = false;
    const markClicked = () => {
      clicked = true;
    };
    details.node.addEventListener('click', markClicked, { once: true });
    try {
      customNavigate(details);
    } finally {
      details.node.removeEventListener('click', markClicked);
    }
    if (!clicked) {
      emitSelect(details.value);
      closeRoot();
    }
  };
}

function isModifiedAnchorClick(event: ReactMouseEvent<HTMLElement>): boolean {
  const target = event.currentTarget;
  if (!target.matches('a[href]')) return false;
  return (
    event.button === 1 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

const TABBABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable]:not([contenteditable="false"])',
].join(',');

function hasTabbableDescendant(container: HTMLElement | null): boolean {
  if (!container) return false;
  for (const el of container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)) {
    if (
      el.tabIndex >= 0 &&
      !el.hasAttribute('disabled') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      el.closest('[hidden], [inert]') == null
    ) {
      return true;
    }
  }
  return false;
}

interface MenuOutsideEvent {
  preventDefault: () => void;
  detail: {
    target?: EventTarget | null;
    originalEvent?: Event;
  };
}

/**
 * Coordinates the optional non-command `footer` slot with Zag's dismissable
 * layer. Because the footer renders inside the floating panel but outside
 * `role="menu"`, Zag's `trackDismissableElement` (which watches `role="menu"`)
 * would otherwise treat pointer downs and focus inside the panel/footer as
 * outside interactions and close the menu.
 */
export function useMenuPanelDismiss(close: () => void) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef(close);
  closeRef.current = close;

  const isInsidePanel = (event: MenuOutsideEvent) => {
    const panel = panelRef.current;
    if (!panel) return false;
    const target = event.detail.target ?? event.detail.originalEvent?.target;
    return target instanceof Node && panel.contains(target);
  };

  return {
    panelRef,
    footerRef,
    machineHandlers: {
      onPointerDownOutside(event: MenuOutsideEvent) {
        if (isInsidePanel(event)) {
          event.preventDefault();
        }
      },
      onFocusOutside(event: MenuOutsideEvent) {
        if (isInsidePanel(event)) {
          event.preventDefault();
        }
      },
      onEscapeKeyDown(event: { preventDefault: () => void }) {
        if (footerRef.current == null) return;
        // Zag's `onPointerDownOutside` flips its internal `restoreFocus` flag
        // to `false` on focusable clicks even when `preventDefault()` kept the
        // menu open (such as clicking a control inside `footer`). Closing via
        // `api.setOpen(false)` sends a clean `CLOSE` so focus returns to the
        // trigger (or `finalFocusEl` / `focusOrigin`).
        event.preventDefault();
        closeRef.current();
      },
    },
  };
}

/**
 * Returns the `value` of the first enabled, checked radio item among top-level
 * entries and groups of `items`. Nested submenus own their own machines, so
 * this scan intentionally stops at submenu boundaries.
 */
export function findCheckedRadioValue(
  items: readonly MenuItem[],
): string | null {
  for (const item of items) {
    if ('type' in item && item.type === 'group') {
      for (const entry of item.items) {
        if (entry.type === 'radio' && entry.checked && !entry.disabled) {
          return entry.value;
        }
      }
    } else if (
      'type' in item &&
      item.type === 'radio' &&
      item.checked &&
      !item.disabled
    ) {
      return item.value;
    }
  }
  return null;
}

function findMenuItemElement(
  listEl: HTMLElement | null,
  value: string,
): HTMLElement | null {
  if (!listEl) return null;
  for (const el of listEl.querySelectorAll<HTMLElement>('[role^="menuitem"]')) {
    if (el.dataset.value === value && el.closest('[role="menu"]') === listEl) {
      return el;
    }
  }
  return null;
}

function parsePixels(value: string | undefined): number {
  if (!value) return 0;
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function scrollMenuItemIntoView(
  listEl: HTMLElement | null,
  itemEl: HTMLElement | null,
): void {
  if (!listEl || !itemEl) return;
  if (listEl.scrollHeight > listEl.clientHeight) {
    const listRect = listEl.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();
    const rawScale =
      listEl.offsetHeight > 0 ? listRect.height / listEl.offsetHeight : 1;
    const scale = rawScale > 0 ? rawScale : 1;
    const style = getComputedStyle(listEl);
    const padTop =
      parsePixels(style.scrollPaddingTop) || parsePixels(style.paddingTop);
    const padBottom =
      parsePixels(style.scrollPaddingBottom) ||
      parsePixels(style.paddingBottom);
    const viewTop = listRect.top + (listEl.clientTop + padTop) * scale;
    const viewBottom =
      listRect.top +
      (listEl.clientTop + listEl.clientHeight - padBottom) * scale;
    if (itemRect.top < viewTop) {
      listEl.scrollTop -= (viewTop - itemRect.top) / scale;
    } else if (itemRect.bottom > viewBottom) {
      listEl.scrollTop += (itemRect.bottom - viewBottom) / scale;
    }
    return;
  }
  itemEl.scrollIntoView?.({ block: 'nearest' });
}

export interface MenuOpenHighlightOptions {
  api: MenuApi;
  service: menu.Service;
  items: readonly MenuItem[];
  highlightedValue?: string | null;
  defaultHighlightedValue?: string | null;
  nested?: boolean;
}

/**
 * Coordinates the initial highlighted row and scroll-into-view when a menu
 * opens (ruling: https://github.com/manti-ui/ui/issues/148#issuecomment-7441881312).
 *
 * - Precedence: controlled `highlightedValue` > `defaultHighlightedValue` >
 *   first enabled checked radio item among top-level entries or groups.
 * - On trigger keyboard opens (`ArrowDown`, `ArrowUp`, `Enter`, `Space`),
 *   replaces Zag's `ARROW_DOWN`/`ARROW_UP` open with `OPEN` whenever a target
 *   value exists so Zag's deferred `highlightFirstItem`/`highlightLastItem`
 *   cannot overwrite the target or emit a spurious `onHighlightChange`.
 * - Scrolls the highlighted row into view inside the menu panel on both
 *   keyboard and pointer opens (Zag's built-in `scrollToHighlightedItem` skips
 *   pointer modality).
 */
export function useMenuOpenHighlight({
  api,
  service,
  items,
  highlightedValue,
  defaultHighlightedValue,
  nested = false,
}: MenuOpenHighlightOptions) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const checkedRadioValue = findCheckedRadioValue(items);

  const isControlled = highlightedValue !== undefined;
  const openTargetValue = isControlled
    ? highlightedValue
    : defaultHighlightedValue !== undefined
      ? defaultHighlightedValue
      : checkedRadioValue;

  const openTargetRef = useRef(openTargetValue);
  openTargetRef.current = openTargetValue;
  const isControlledRef = useRef(isControlled);
  isControlledRef.current = isControlled;
  const apiRef = useRef(api);
  apiRef.current = api;
  const serviceRef = useRef(service);
  serviceRef.current = service;

  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = !wasOpenRef.current && api.open;
    wasOpenRef.current = api.open;
    if (!justOpened) return;

    const target = openTargetRef.current;
    if (target == null) return;

    if (
      !isControlledRef.current &&
      serviceRef.current.context.get('highlightedValue') !== target
    ) {
      apiRef.current.setHighlightedValue(target);
    }

    let cancelled = false;
    const frameId = requestAnimationFrame(() => {
      if (cancelled) return;
      // Submenus opened from the keyboard receive `OPEN_AUTOFOCUS`, which runs
      // Zag's deferred `highlightFirstItem` on a microtask/rAF. Re-assert the
      // checked radio target unconditionally here: `highlightFirstItem` may
      // have just queued a React state update in an earlier rAF of the same
      // tick before `context.get('highlightedValue')` reflects it.
      if (nested && !isControlledRef.current) {
        apiRef.current.setHighlightedValue(target);
      }
      const valueToScroll = nested
        ? target
        : (serviceRef.current.context.get('highlightedValue') ?? target);
      const itemEl = findMenuItemElement(listRef.current, valueToScroll);
      scrollMenuItemIntoView(listRef.current, itemEl);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
    };
  }, [api.open, nested]);

  const wrapTriggerProps = (
    triggerProps: Record<string, unknown>,
  ): Record<string, unknown> => {
    const machineOnKeyDown = triggerProps.onKeyDown as
      | ((event: ReactKeyboardEvent<HTMLElement>) => void)
      | undefined;

    return {
      ...triggerProps,
      onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
        if (
          !event.defaultPrevented &&
          !apiRef.current.open &&
          openTargetRef.current != null &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          (event.key === 'ArrowDown' ||
            event.key === 'ArrowUp' ||
            event.key === 'Enter' ||
            event.key === ' ' ||
            event.key === 'Spacebar')
        ) {
          const currentTarget = event.currentTarget;
          if (
            currentTarget.hasAttribute('disabled') ||
            currentTarget.getAttribute('aria-disabled') === 'true'
          ) {
            return;
          }
          event.preventDefault();
          apiRef.current.setOpen(true);
          return;
        }
        machineOnKeyDown?.(event);
      },
    };
  };

  return { listRef, wrapTriggerProps };
}

/** Identity of the enclosing command, so item slots can ask for their state. */
interface MenuItemContextValue {
  value: string;
  disabled?: boolean;
  checked?: boolean;
}

const MenuItemContext = createContext<MenuItemContextValue | null>(null);

/** Identity of the enclosing `Menu.Group`, so its label can point back at it. */
const MenuGroupContext = createContext<string | null>(null);

export type ContextMenuTriggerProps = HTMLAttributes<HTMLDivElement>;

/** The region that opens a context menu on right-click (or long-press). */
function ContextMenuTrigger({ className, ...rest }: ContextMenuTriggerProps) {
  const { api } = useMenuContext('ContextMenu.Trigger');
  return (
    <div
      {...mergeProps(rest, api.getContextTriggerProps())}
      className={cx(className)}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Content                                                                     */
/* -------------------------------------------------------------------------- */

export interface MenuContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Props merged onto the positioner that wraps the panel. */
  positionerProps?: HTMLAttributes<HTMLDivElement>;
}

/**
 * The floating panel. Renders nothing while the menu is closed, and portals the
 * open panel out of the trigger's stacking context.
 */
function MenuContent({
  children,
  className,
  positionerProps,
  ...rest
}: MenuContentProps) {
  const {
    api,
    service,
    nested,
    size,
    contentProps: rootContentProps,
    contentClassName,
    footer,
    panelRef,
    listRef,
    footerRef,
  } = useMenuContext('Menu.Content');
  const lastHighlightedRef = useRef<string | null>(null);
  const tabbedIntoFooterRef = useRef(false);

  if (!api.open) return null;

  const hasFooter = !nested && footer != null && typeof footer !== 'boolean';

  if (!hasFooter) {
    return (
      <Portal>
        {/* The panel is portalled out of the trigger, so the size cannot inherit:
            stamp it on the positioner and the size channel resolves the row
            rhythm for everything inside. */}
        <div
          {...mergeProps(positionerProps ?? {}, api.getPositionerProps())}
          data-size={size}
        >
          <div
            ref={listRef}
            {...mergeProps(rootContentProps ?? {}, rest, api.getContentProps())}
            data-nested={nested ? '' : undefined}
            className={cx(
              rootContentProps?.className,
              contentClassName,
              className,
            )}
          >
            {children}
          </div>
        </div>
      </Portal>
    );
  }

  const machineContentProps = api.getContentProps() as WithDataAttributes<
    HTMLAttributes<HTMLDivElement>
  >;
  const {
    'aria-label': rootAriaLabel,
    'aria-labelledby': rootAriaLabelledBy,
    'aria-describedby': rootAriaDescribedBy,
    ...panelRootContentProps
  } = rootContentProps ?? {};

  const machineOnKeyDown = machineContentProps.onKeyDown;

  const handleListKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (
      event.key === 'Tab' &&
      !event.shiftKey &&
      hasTabbableDescendant(footerRef?.current ?? null)
    ) {
      // Allow native Tab to move focus from `role="menu"` into the sibling
      // footer instead of letting Zag's `isValidTabEvent` preventDefault it.
      // Guard against a pending `focusMenu` rAF from a recent Arrow/Home/End
      // key pulling focus back out of the footer on the next frame.
      tabbedIntoFooterRef.current = true;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          tabbedIntoFooterRef.current = false;
        });
      });
      const current = service.context.get('highlightedValue');
      if (current != null) {
        lastHighlightedRef.current = current;
        api.setHighlightedValue('');
      }
      return;
    }
    machineOnKeyDown?.(event);
  };

  const handleListPointerDown = () => {
    tabbedIntoFooterRef.current = false;
  };

  const handleListFocus = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (
      event.target !== event.currentTarget ||
      !(event.relatedTarget instanceof HTMLElement) ||
      !footerRef?.current?.contains(event.relatedTarget)
    ) {
      return;
    }
    if (tabbedIntoFooterRef.current) {
      tabbedIntoFooterRef.current = false;
      event.relatedTarget.focus({ preventScroll: true });
      return;
    }
    if (service.context.get('highlightedValue') != null) return;
    const enabledItems = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        '[role^="menuitem"]:not([data-disabled])',
      ),
    );
    const saved = lastHighlightedRef.current;
    const savedItem = saved
      ? enabledItems.find((el) => el.dataset.value === saved)
      : undefined;
    const targetItem = savedItem ?? enabledItems[enabledItems.length - 1];
    const nextValue = targetItem?.dataset.value;
    if (nextValue) {
      api.setHighlightedValue(nextValue);
    }
  };

  const handleFooterKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Tab' && event.shiftKey) {
      tabbedIntoFooterRef.current = false;
    }
  };

  const handleFooterFocus = () => {
    const current = service.context.get('highlightedValue');
    if (current != null) {
      lastHighlightedRef.current = current;
      api.setHighlightedValue('');
    }
  };

  const panelProps = mergeProps(panelRootContentProps, rest, {
    dir: machineContentProps.dir,
    hidden: machineContentProps.hidden,
    onPointerEnter: machineContentProps.onPointerEnter,
  });

  return (
    <Portal>
      {/* The panel is portalled out of the trigger, so the size cannot inherit:
          stamp it on the positioner and the size channel resolves the row
          rhythm for everything inside. */}
      <div
        {...mergeProps(positionerProps ?? {}, api.getPositionerProps())}
        data-size={size}
      >
        <div
          ref={panelRef}
          {...panelProps}
          data-scope="menu"
          data-part="content"
          data-state={machineContentProps['data-state']}
          data-placement={machineContentProps['data-placement']}
          data-side={machineContentProps['data-side']}
          className={cx(
            rootContentProps?.className,
            contentClassName,
            className,
          )}
        >
          <div
            ref={listRef}
            data-scope="menu"
            data-part="list"
            id={machineContentProps.id}
            role={machineContentProps.role}
            tabIndex={machineContentProps.tabIndex}
            dir={machineContentProps.dir}
            aria-label={machineContentProps['aria-label'] ?? rootAriaLabel}
            aria-labelledby={
              machineContentProps['aria-labelledby'] ?? rootAriaLabelledBy
            }
            aria-describedby={rootAriaDescribedBy}
            aria-activedescendant={machineContentProps['aria-activedescendant']}
            onKeyDown={handleListKeyDown}
            onPointerDown={handleListPointerDown}
            onFocus={handleListFocus}
          >
            {children}
          </div>
          <div
            ref={footerRef}
            data-scope="menu"
            data-part="footer"
            onKeyDown={handleFooterKeyDown}
            onFocus={handleFooterFocus}
          >
            {footer}
          </div>
        </div>
      </div>
    </Portal>
  );
}

/* -------------------------------------------------------------------------- */
/* Command slots                                                               */
/* -------------------------------------------------------------------------- */

export type MenuItemSlotProps = HTMLAttributes<HTMLSpanElement>;

/** Leading icon or affordance on a command. */
function MenuItemIcon({ className, ...rest }: MenuItemSlotProps) {
  return (
    <span
      data-scope="menu"
      data-part="item-icon"
      aria-hidden="true"
      className={cx(className)}
      {...rest}
    />
  );
}

/** The command label. Grows to fill the row so trailing slots align right. */
function MenuItemText({ className, ...rest }: MenuItemSlotProps) {
  const context = useContext(MenuContext);
  const item = useContext(MenuItemContext);
  const machineProps: MenuItemSlotProps =
    context != null && item != null
      ? (context.api.getItemTextProps(item) as MenuItemSlotProps)
      : ({
          'data-scope': 'menu',
          'data-part': 'item-text',
        } as MenuItemSlotProps);
  return <span {...mergeProps(rest, machineProps)} className={cx(className)} />;
}

/** Trailing hint, e.g. a keyboard shortcut. */
function MenuItemShortcut({ className, ...rest }: MenuItemSlotProps) {
  return (
    <span
      data-scope="menu"
      data-part="item-shortcut"
      className={cx(className)}
      {...rest}
    />
  );
}

export interface MenuItemIndicatorProps extends MenuItemSlotProps {
  /** Icon shown while the command is checked. Defaults to a check mark. */
  children?: ReactNode;
}

/** Checked indicator for checkbox and radio commands. */
function MenuItemIndicator({
  children,
  className,
  ...rest
}: MenuItemIndicatorProps) {
  const { api } = useMenuContext('Menu.ItemIndicator');
  const item = useContext(MenuItemContext);
  if (item == null) {
    throw new Error('Menu.ItemIndicator must be rendered inside a menu item.');
  }
  return (
    <span
      {...mergeProps(rest, api.getItemIndicatorProps(item))}
      className={cx(className)}
    >
      {children ?? <CheckIcon />}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Commands                                                                    */
/* -------------------------------------------------------------------------- */

interface MenuItemOwnProps {
  /** Unique value reported to `onSelect`. */
  value: string;
  disabled?: boolean;
  /** Semantic visual tone exposed as `data-tone`. */
  tone?: MenuTone;
  /** Leading icon or affordance. Shorthand for `Menu.ItemIcon`. */
  icon?: ReactNode;
  /** Trailing hint, e.g. a keyboard shortcut. Shorthand for `Menu.ItemShortcut`. */
  shortcut?: ReactNode;
  /** Close the menu once this command is activated. */
  closeOnSelect?: boolean;
  /** Called when this command is activated, alongside the root's `onSelect`. */
  onSelect?: MenuSelectHandler;
  /** Destination URL. Renders the item root as an `<a>` when `as` is not set. */
  href?: string;
  /** Browsing context for a link item (for example `'_blank'`). */
  target?: HTMLAttributeAnchorTarget;
  /** Relationship of the linked URL (for example `'noopener noreferrer'`). */
  rel?: string;
}

export type MenuItemProps<TElement extends ElementType = 'div'> =
  PolymorphicProps<TElement, MenuItemOwnProps & DataAttributes>;

export interface MenuCheckboxItemProps
  extends
    Omit<MenuItemOwnProps, 'href' | 'target' | 'rel'>,
    WithDataAttributes<Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'>> {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export type MenuRadioItemProps = MenuCheckboxItemProps;

interface MenuCommandItemProps
  extends
    MenuItemOwnProps,
    WithDataAttributes<Omit<HTMLAttributes<HTMLElement>, 'onSelect'>> {
  as?: ElementType;
  type?: 'checkbox' | 'radio';
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  [key: string]: unknown;
}

function MenuCommandItem({
  as,
  type,
  value,
  disabled,
  tone,
  icon,
  shortcut,
  closeOnSelect,
  onSelect,
  href,
  target,
  rel,
  checked,
  onCheckedChange,
  children,
  className,
  ...rest
}: MenuCommandItemProps) {
  const { api, registerItem, emitSelect } = useMenuContext('Menu.Item');
  const isOption = type === 'checkbox' || type === 'radio';

  useEffect(() => {
    if (onSelect == null) return;
    return registerItem(value, onSelect);
  }, [registerItem, value, onSelect]);

  const machineItemProps = isOption
    ? api.getOptionItemProps({
        type,
        value,
        checked: checked ?? false,
        disabled,
        closeOnSelect,
        onCheckedChange,
      })
    : api.getItemProps({ value, disabled, closeOnSelect });

  const Root = (as ?? (href !== undefined ? 'a' : 'div')) as ElementType;
  const isCustomRoot = as != null || href !== undefined;
  const linkProps: Record<string, unknown> = {
    ...(href !== undefined ? { href } : {}),
    ...(target !== undefined ? { target } : {}),
    ...(rel !== undefined ? { rel } : {}),
  };

  const machineOnClick = machineItemProps.onClick as
    | MouseEventHandler<HTMLElement>
    | undefined;
  const {
    onClick: externalOnClick,
    onAuxClick: externalOnAuxClick,
    ...rootRest
  } = rest;
  const tabIndexProps: Record<string, unknown> =
    isCustomRoot && rootRest.tabIndex === undefined ? { tabIndex: -1 } : {};

  const correctedMachineProps: Record<string, unknown> = {
    ...machineItemProps,
    onClick: ((event) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      const wasPrevented = event.defaultPrevented;
      externalOnClick?.(event);
      if (!wasPrevented && event.defaultPrevented) return;
      if (isModifiedAnchorClick(event)) return;
      emitSelect(value);
      api.setHighlightedValue(value);
      machineOnClick?.(event);
    }) satisfies MouseEventHandler<HTMLElement>,
    onAuxClick: ((event) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      externalOnAuxClick?.(event);
    }) satisfies MouseEventHandler<HTMLElement>,
  };

  const toneProps: Record<string, unknown> =
    tone === 'danger'
      ? { 'data-tone': 'danger', 'data-variant': 'danger' }
      : {};

  const itemState: MenuItemContextValue = isOption
    ? { value, disabled, checked: checked ?? false }
    : { value, disabled };

  const mergedRootProps = mergeProps(
    rootRest,
    linkProps,
    tabIndexProps,
    correctedMachineProps,
    toneProps,
  ) as Record<string, unknown>;

  return (
    <MenuItemContext.Provider value={itemState}>
      <Root {...mergedRootProps} className={cx(className)}>
        {icon != null && <MenuItemIcon>{icon}</MenuItemIcon>}
        <MenuItemText>{children}</MenuItemText>
        {shortcut != null && <MenuItemShortcut>{shortcut}</MenuItemShortcut>}
        {isOption && <MenuItemIndicator />}
      </Root>
    </MenuItemContext.Provider>
  );
}

/** A selectable command or navigation link. */
function MenuItem<TElement extends ElementType = 'div'>(
  props: MenuItemProps<TElement>,
) {
  return <MenuCommandItem {...(props as MenuCommandItemProps)} />;
}

/** A controlled checkable command, rendered as `menuitemcheckbox`. */
function MenuCheckboxItem(props: MenuCheckboxItemProps) {
  return <MenuCommandItem {...props} type="checkbox" />;
}

/** A controlled radio command, normally rendered inside a labelled group. */
function MenuRadioItem(props: MenuRadioItemProps) {
  return <MenuCommandItem {...props} type="radio" />;
}

/* -------------------------------------------------------------------------- */
/* Grouping                                                                    */
/* -------------------------------------------------------------------------- */

export type MenuGroupProps = HTMLAttributes<HTMLDivElement>;

/** A titled cluster of commands. Pair with `Menu.GroupLabel`. */
function MenuGroup({ id, className, children, ...rest }: MenuGroupProps) {
  const { api } = useMenuContext('Menu.Group');
  const autoId = useId();
  const groupId = id ?? autoId;
  return (
    <MenuGroupContext.Provider value={groupId}>
      <div
        {...mergeProps(rest, api.getItemGroupProps({ id: groupId }))}
        className={cx(className)}
      >
        {children}
      </div>
    </MenuGroupContext.Provider>
  );
}

export type MenuGroupLabelProps = HTMLAttributes<HTMLDivElement>;

/** The heading of a `Menu.Group`. */
function MenuGroupLabel({ className, ...rest }: MenuGroupLabelProps) {
  const { api } = useMenuContext('Menu.GroupLabel');
  const groupId = useContext(MenuGroupContext);
  if (groupId == null) {
    throw new Error('Menu.GroupLabel must be rendered inside a <Menu.Group>.');
  }
  return (
    <div
      {...mergeProps(rest, api.getItemGroupLabelProps({ htmlFor: groupId }))}
      className={cx(className)}
    />
  );
}

export type MenuSeparatorProps = HTMLAttributes<HTMLDivElement>;

/** A divider between clusters of commands. */
function MenuSeparator({ className, ...rest }: MenuSeparatorProps) {
  const { api } = useMenuContext('Menu.Separator');
  return (
    <div
      {...mergeProps(rest, api.getSeparatorProps())}
      className={cx(className)}
    />
  );
}

/** Every part below the trigger, shared by `Menu` and `ContextMenu`. */
export const menuParts = {
  ContextTrigger: ContextMenuTrigger,
  Content: MenuContent,
  Item: MenuItem,
  CheckboxItem: MenuCheckboxItem,
  RadioItem: MenuRadioItem,
  ItemIcon: MenuItemIcon,
  ItemText: MenuItemText,
  ItemShortcut: MenuItemShortcut,
  ItemIndicator: MenuItemIndicator,
  Group: MenuGroup,
  GroupLabel: MenuGroupLabel,
  Separator: MenuSeparator,
};
