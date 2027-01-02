import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  forwardRef,
  useId,
} from "react";
import { useLayer } from "../../utils/layers.js";
import type {
  BreadcrumbItem,
  BreadcrumbProps,
  BreadcrumbClasses,
} from "./utils/types.js";
import {
  DEFAULT_BREADCRUMB_CLASSES,
  UNSTYLED_BREADCRUMB_CLASSES,
  BREADCRUMB_TOOLTIP_WRAPPER,
} from "./utils/constants.js";
import { ChevronRightIcon, EllipsisIcon as DefaultEllipsisIcon } from "./icons.js";
import BreadcrumbItemContent from "./components/BreadcrumbItemContent.js";
import Tooltip from "../Tooltip/Tooltip.js";
import type { TooltipBaseProps } from "../Tooltip/utils/types.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { isBrowser, MIRROR_IN_RTL, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import MenuSurface from "../../utils/menu/MenuSurface.js";
import { useMenuNavigation } from "../../utils/menu/useMenuNavigation.js";

/**
 * A click the browser should keep: a new tab, a new window, a download.
 *
 * SPA navigation through `onItemClick` is for a plain primary click. Cmd/Ctrl,
 * Shift, Alt or a non-primary button ask for the link's native behaviour, and
 * calling `preventDefault` on them swallowed the new tab.
 */
const isModifiedClick = (event?: React.MouseEvent): boolean =>
  !!event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0);

const TABBABLE =
  "a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[contenteditable]:not([contenteditable=false]),[tabindex]";

/**
 * The first tab stop after `from` in document order, outside `skip`.
 *
 * The menu is portalled to the end of `<body>`, so a native Tab out of it
 * continued from there — forward to the top of the page, backward to the last
 * code block. Tab out of the menu moves on from the trigger instead.
 */
const nextTabStopAfter = (from: HTMLElement, skip: Element | null): HTMLElement | null => {
  for (const el of from.ownerDocument.querySelectorAll<HTMLElement>(TABBABLE)) {
    if (el.tabIndex < 0 || from.contains(el) || skip?.contains(el)) continue;
    if (!(from.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    if (el.getClientRects().length === 0) continue;
    return el;
  }
  return null;
};

/**
 * Cancels the focus ring on the item a pointer open focuses.
 *
 * The menu focuses its first item on every open, and that programmatic focus
 * inherits whatever modality the browser last saw: WebKit showed the ring after
 * a tap, Chromium after any earlier Escape. A pointer user did not ask for a
 * ring; the first arrow key drops this class and the ring comes back.
 */
const POINTER_OPEN_ITEM = "focus-visible:outline-none focus-visible:ring-0";


/**
 * A trail item's tooltip, closed by activating the item.
 *
 * A tap opens a tooltip through the emulated `mouseenter`, and on a touch
 * screen nothing closes it until the next tap somewhere else: on a wrapped
 * trail `Go to homepage` sat over `Reports`, the crumb below it, and covered
 * the next tap target. A click — tap, mouse or Enter — closes it and keeps it
 * closed, delay timer included, until the pointer leaves or focus moves on.
 */
function CrumbTooltip({
  children,
  ...tooltipProps
}: Pick<
  TooltipBaseProps,
  "children" | "className" | "content" | "side" | "sideOffset" | "maxWidth" | "delayDuration" | "showArrow"
>) {
  const [open, setOpen] = useState(false);
  const dismissedRef = useRef(false);
  const onOpenChange = useCallback((next: boolean) => {
    if (next && dismissedRef.current) return;
    setOpen(next);
  }, []);
  return (
    <li
      onClickCapture={() => {
        dismissedRef.current = true;
        setOpen(false);
      }}
      onPointerLeave={(e) => {
        // A touch pointer "leaves" as the finger lifts, before the click.
        if (e.pointerType === "mouse") dismissedRef.current = false;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) dismissedRef.current = false;
      }}
    >
      <Tooltip {...tooltipProps} open={open} onOpenChange={onOpenChange}>
        {children}
      </Tooltip>
    </li>
  );
}

CrumbTooltip.displayName = "CrumbTooltip";

function CollapsedDropdownItem({
  item,
  pointerOpen,
  itemClassName,
  itemDisabledClassName,
  iconClassName,
  onClick,
  onKeyDown,
  setRef,
  index,
}: {
  item: BreadcrumbItem;
  pointerOpen: boolean;
  itemClassName?: string;
  itemDisabledClassName?: string;
  iconClassName?: string;
  onClick: (item: BreadcrumbItem, event?: React.MouseEvent) => void;
  onKeyDown: (e: React.KeyboardEvent, index: number) => void;
  setRef: (index: number, el: HTMLElement | null) => void;
  index: number;
}) {
  const isDisabled = !!item.disabled;

  const handleClick = (event: React.MouseEvent) => {
    if (!isDisabled) onClick(item, event);
  };

  const content = <BreadcrumbItemContent item={item} iconClassName={iconClassName} />;

  const button = item.href && !isDisabled ? (
    <a
      ref={(el) => setRef(index, el)}
      href={item.href}
      role="menuitem"
      tabIndex={-1}
      className={cn(itemClassName, pointerOpen && POINTER_OPEN_ITEM) || undefined}
      onClick={handleClick}
      onKeyDown={(e) => onKeyDown(e, index)}
    >
      {content}
    </a>
  ) : (
    <button
      ref={(el) => setRef(index, el)}
      type="button"
      role="menuitem"
      tabIndex={-1}
      className={cn(itemClassName, isDisabled && itemDisabledClassName, pointerOpen && POINTER_OPEN_ITEM) || undefined}
      onClick={handleClick}
      onKeyDown={(e) => onKeyDown(e, index)}
      disabled={isDisabled}
      data-disabled={isDisabled || undefined}
      aria-disabled={isDisabled || undefined}
    >
      {content}
    </button>
  );

  /**
   * No tooltip in here, unlike the trail.
   *
   * A tooltip on a trail item earns its place: the label may be truncated and
   * the trail is one line. In the dropdown the full label is already on screen,
   * so the tooltip repeats it — and the menu focuses its first item on open, so
   * it opens with no pointer anywhere near it and lands on the row BELOW. With
   * the default `side="bottom"` and 36px rows, `View all projects` covered
   * `Web Development` the moment the menu opened.
   */
  return button;
}

CollapsedDropdownItem.displayName = "CollapsedDropdownItem";

function DropdownPortal({
  buttonRef,
  dropdownId,
  dropdownClassName,
  dropdownItemClassName,
  dropdownItemDisabledClassName,
  iconClassName,
  collapsedItems,
  position,
  zIndex,
  gap,
  onItemClick,
  onMenuKeyDown,
  setMenuItemRef,
  menuItemRefs,
  portalContainer,
  keepMounted,
  isOpen,
  pointerOpen,
  ellipsisAriaLabel,
}: {
  /** Opened by a pointer, and no key pressed in it since. */
  pointerOpen: boolean;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  /** Mounted while closed only under `keepMounted`, hidden. */
  isOpen: boolean;
  dropdownId: string;
  /** The trigger's label, reused to name the surface it opens. */
  ellipsisAriaLabel: string;
  dropdownClassName?: string;
  dropdownItemClassName?: string;
  dropdownItemDisabledClassName?: string;
  iconClassName?: string;
  collapsedItems: BreadcrumbItem[];
  position: "top" | "bottom" | "left" | "right";
  zIndex: number;
  gap: number;
  onItemClick: (item: BreadcrumbItem) => void;
  onMenuKeyDown: (e: React.KeyboardEvent, index: number) => void;
  setMenuItemRef: (index: number, el: HTMLElement | null) => void;
  menuItemRefs: React.RefObject<(HTMLElement | null)[]>;
  portalContainer?: HTMLElement | null;
  keepMounted?: boolean;
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // On each open, not on mount: a kept-mounted menu mounts closed.
  useEffect(() => {
    if (isOpen && menuItemRefs.current.length > 0) {
      const firstEnabled = menuItemRefs.current.find((el) => el && !el.hasAttribute("disabled"));
      firstEnabled?.focus();
    }
  }, [isOpen, menuItemRefs]);

  return (
    <MenuSurface
      ref={dropdownRef}
      trigger={buttonRef}
      isOpen={isOpen}
      side={position}
      gap={gap}
      zIndex={zIndex}
      portalContainer={portalContainer}
      keepMounted={keepMounted}
      matchTriggerWidth={false}
      id={dropdownId}
      role="menu"
      // The trigger's own label, on the surface it opens: a `menu` is not named
      // by the items inside it, so it announced as "menu" and nothing else.
      aria-label={ellipsisAriaLabel}
      className={dropdownClassName || undefined}
      data-state={isOpen ? "open" : "closed"}
      data-position={position}
      data-breadcrumb-dropdown-id={dropdownId}
    >
      {collapsedItems.map((item, idx) => (
        <CollapsedDropdownItem
          key={item.id}
          item={item}
          pointerOpen={pointerOpen}
          index={idx}
          itemClassName={dropdownItemClassName}
          itemDisabledClassName={dropdownItemDisabledClassName}
          iconClassName={iconClassName}
          onClick={onItemClick}
          onKeyDown={onMenuKeyDown}
          setRef={setMenuItemRef}
        />
      ))}
    </MenuSurface>
  );
}

DropdownPortal.displayName = "DropdownPortal";

/**
 * Component: Breadcrumb
 *
 * Purpose:
 * A navigation trail showing the user's location in a page hierarchy.
 * Automatically truncates long trails into a dropdown with keyboard navigation.
 *
 * AI Usage Guidelines:
 * - Pass an `items` array — last item is always the active page
 * - Use `maxVisible` to collapse deep hierarchies
 * - Items with `href` render as links, others as buttons
 * - Use `onItemClick` for SPA navigation (preventDefault is handled)
 *
 * Behavior:
 * - Truncation: first item + last N-1 items visible, middle items in dropdown
 * - Dropdown: portal-rendered, keyboard navigable, closes on outside click/Escape
 * - Disabled items: skipped in navigation, `aria-disabled`, no click handlers
 *
 * Reference:
 * - BREADCRUMB.ai.md (this directory) — full AI knowledge doc with props, styling guide, patterns
 * - src/pages/demo/BreadcrumbDemo.tsx — live demo with all features implemented
 */
const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  (
    {
      items,
      maxVisible = 4,
      separator,
      onItemClick,
      "aria-label": ariaLabel = "Breadcrumb",
      classes: classesProp,
      unstyled = false,
      className,
      style,
      ellipsisIcon,
      iconSize = 16,
      showTooltips = true,
      tooltipSide = "bottom",
      tooltipOffset = 4,
      defaultTooltipProps,
      ellipsisTooltip,
      ellipsisTooltipProps,
      dropdownSide = "top",
      dropdownZIndex: dropdownZIndexProp,
      portalContainer,
      keepMounted = false,
      ellipsisAriaLabel = "Show collapsed breadcrumb items",
      onDropdownOpenChange,
      ...rest
    },
    ref,
  ) => {
    const dropdownZIndex = useLayer(dropdownZIndexProp);

    const generatedId = useId();
    const dropdownId = `breadcrumb-dropdown-${generatedId}`;

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    // Opened by a pointer and no key pressed since: see POINTER_OPEN_ITEM.
    // Read from `pointerdown`, not from the click's `detail`, because a
    // synthetic click is not a pointer and keeps the keyboard's ring.
    const [pointerOpen, setPointerOpen] = useState(false);
    const pointerDownRef = useRef(false);
    const shouldRestoreFocusRef = useRef(false);
    const ellipsisButtonRef = useRef<HTMLButtonElement>(null);
    const menuItemRefs = useRef<(HTMLElement | null)[]>([]);
    // The same 4px every other menu in the library leaves between trigger and
    // surface. At 0 the menu's edge met the ellipsis's and crossed the border
    // of whatever the trail sat in, so it read as glued on rather than opened.
    const dropdownOffset = 4;

    /**
     * Every path that changes the dropdown's state reports it, rather than an
     * effect watching the state.
     *
     * The effect was guarded by a `mountedRef` so it would not fire on mount,
     * and StrictMode's double invoke walks straight through that: the first
     * pass sets the ref, the cleanup runs, the second pass sees a mounted ref
     * and calls back with `false`. The demo page's `onDropdownOpenChange`
     * example printed "Dropdown closed" on arrival, before anything had opened.
     * A callback that reports a change is called BY the change.
     */
    const openRef = useRef(false);
    const setDropdownOpen = useCallback(
      (next: boolean) => {
        // The guard reads a ref rather than the state: several of the callers
        // are document listeners that close over the value they were bound
        // with. Outside the updater, too — React may run an updater twice, so
        // a callback fired inside one is fired twice.
        if (openRef.current === next) return;
        openRef.current = next;
        setIsDropdownOpen(next);
        onDropdownOpenChange?.(next);
      },
      [onDropdownOpenChange],
    );

    const prefersReducedMotion = useReducedMotion();
    const baseClassesRaw = unstyled ? UNSTYLED_BREADCRUMB_CLASSES : DEFAULT_BREADCRUMB_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);
    // `linkAndItem` is internal: the anchor's combined class, not a slot a
    // consumer can name.
    const mergedClasses: Required<BreadcrumbClasses> & { linkAndItem: string } = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        list: mergeSlot(baseClasses.list, classesProp?.list),
        item: mergeSlot(baseClasses.item, classesProp?.item),
        link: mergeSlot(baseClasses.link, classesProp?.link),
        // The anchor paints from `link` AND `item`. Composing each slot on its
        // own and joining them applied the library's `item` after the
        // consumer's `link` override and beat it — both carry `rounded`. Library
        // halves first, then consumer halves, so the consumer stays last however
        // many slots land on one element.
        linkAndItem: mergeSlot(
          cn(baseClasses.link, baseClasses.item),
          // `link` after `item`: it is the anchor's own slot, so on the anchor
          // it wins. The other way round, a consumer's `item` colour painted
          // every link, and a `link: "text-cl-accent"` showed nothing.
          cn(classesProp?.item, classesProp?.link),
        ),
        separator: mergeSlot(baseClasses.separator, classesProp?.separator),
        itemIcon: mergeSlot(baseClasses.itemIcon, classesProp?.itemIcon),
        ellipsis: mergeSlot(baseClasses.ellipsis, classesProp?.ellipsis),
        ellipsisTrigger: mergeSlot(baseClasses.ellipsisTrigger, classesProp?.ellipsisTrigger),
        content: mergeSlot(baseClasses.content, classesProp?.content),
        collapsedItem: mergeSlot(baseClasses.collapsedItem, classesProp?.collapsedItem),
      }),
      [classesProp, baseClasses],
    );

    const handleClickOutside = useCallback(
      (event: MouseEvent | TouchEvent) => {
        const target = event.target as Node;
        if (ellipsisButtonRef.current?.contains(target)) return;
        const menuEls = menuItemRefs.current;
        for (const el of menuEls) {
          if (el?.contains(target)) return;
        }
        const portalDropdown = (target as HTMLElement).closest?.(
          `[data-breadcrumb-dropdown-id="${dropdownId}"]`,
        );
        if (portalDropdown) return;
        setDropdownOpen(false);
        returnFocusAfterOutsidePress(ellipsisButtonRef.current, event);
      },
      [dropdownId, setDropdownOpen],
    );

    useEffect(() => {
      if (!isDropdownOpen || !isBrowser) return;
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }, [isDropdownOpen, handleClickOutside]);

    useEffect(() => {
      if (!isDropdownOpen || !isBrowser) return;
      const handleScroll = () => {
        // The focused item is about to unmount. Without the flag focus fell to
        // `<body>` and the next Tab started again from the top of the page.
        const active = document.activeElement;
        if (active && menuItemRefs.current.some((el) => el?.contains(active))) {
          shouldRestoreFocusRef.current = true;
        }
        setDropdownOpen(false);
      };
      window.addEventListener("scroll", handleScroll, true);
      return () => window.removeEventListener("scroll", handleScroll, true);
    }, [isDropdownOpen, setDropdownOpen]);

    useEffect(() => {
      if (!isDropdownOpen || !isBrowser) return;
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setDropdownOpen(false);
          ellipsisButtonRef.current?.focus({ preventScroll: true });
        }
      };
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }, [isDropdownOpen, setDropdownOpen]);

    useEffect(() => {
      if (!isDropdownOpen || !isBrowser) return;
      const handleFocusOut = (e: FocusEvent) => {
        const related = e.relatedTarget as Node | null;
        if (!related) return;
        if (ellipsisButtonRef.current?.contains(related)) return;
        for (const el of menuItemRefs.current) {
          if (el?.contains(related)) return;
        }
        const portalDropdown = (related as HTMLElement).closest?.(
          `[data-breadcrumb-dropdown-id="${dropdownId}"]`,
        );
        if (portalDropdown) return;
        setDropdownOpen(false);
      };
      document.addEventListener("focusout", handleFocusOut);
      return () => document.removeEventListener("focusout", handleFocusOut);
    }, [isDropdownOpen, dropdownId, setDropdownOpen]);

    const handleItemClick = useCallback(
      (item: BreadcrumbItem, event?: React.MouseEvent) => {
        if (item.disabled) return;
        // A modified click on a link is the browser's: new tab, new window.
        if (isModifiedClick(event) && (event?.currentTarget as Element | undefined)?.hasAttribute("href")) return;
        if (item.onClick || onItemClick) event?.preventDefault();
        item.onClick?.();
        onItemClick?.(item);
        if (openRef.current) shouldRestoreFocusRef.current = true;
        setDropdownOpen(false);
      },
      [onItemClick, setDropdownOpen],
    );

    const handleEllipsisPointerDown = useCallback(() => {
      pointerDownRef.current = true;
    }, []);

    const handleEllipsisClick = useCallback(() => {
      const next = !openRef.current;
      if (next) setPointerOpen(pointerDownRef.current);
      pointerDownRef.current = false;
      setDropdownOpen(next);
    }, [setDropdownOpen]);

    const handleEllipsisKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        // Enter/Space handled natively by <button> — only add non-native keys
        if (e.key === "ArrowDown" && !isDropdownOpen) {
          e.preventDefault();
          setPointerOpen(false);
          setDropdownOpen(true);
        }
      },
      [isDropdownOpen, setDropdownOpen],
    );

    const setMenuItemRef = useCallback(
      (index: number, el: HTMLElement | null) => {
        menuItemRefs.current[index] = el;
      },
      [],
    );

    const { visibleItems, collapsedItems, shouldTruncate } = useMemo(() => {
      const totalItems = items.length;
      const effectiveMaxVisible = Math.max(maxVisible, 2);

      if (totalItems <= effectiveMaxVisible) {
        return { visibleItems: items, collapsedItems: [], shouldTruncate: false };
      }

      const firstItem = items[0];
      const itemsToShowAtEnd = effectiveMaxVisible - 1;
      const lastItems = items.slice(-itemsToShowAtEnd);
      const collapsed = items.slice(1, totalItems - itemsToShowAtEnd);

      return {
        visibleItems: [firstItem, ...lastItems],
        collapsedItems: collapsed,
        shouldTruncate: true,
      };
    }, [items, maxVisible]);

    useEffect(() => {
      menuItemRefs.current = menuItemRefs.current.slice(0, collapsedItems.length);
    }, [collapsedItems.length]);

    /**
     * The shared keyboard model, driving real DOM focus.
     *
     * This menu moves focus rather than pointing with `aria-activedescendant`,
     * so the index the primitive owns is applied to the item refs here. The
     * navigation itself — wrap, skip disabled, Home/End, Enter and Space — is
     * no longer written out per component.
     */
    const {
      activeIndex: activeItemIndex,
      setActiveIndex: setActiveItemIndex,
      onKeyDown: onMenuKeyDown,
    } = useMenuNavigation<BreadcrumbItem>({
      items: collapsedItems,
      isOpen: isDropdownOpen,
      isDisabled: (item) => !!item.disabled,
      onSelect: (item) => handleItemClick(item),
      typeahead: { getLabel: (item) => item.label },
      onClose: (reason) => {
        setDropdownOpen(false);
        // Escape returns to the trigger; Tab is already leaving.
        if (reason === "escape") shouldRestoreFocusRef.current = true;
      },
    });

    useEffect(() => {
      if (isDropdownOpen && activeItemIndex >= 0) {
        menuItemRefs.current[activeItemIndex]?.focus();
      }
    }, [isDropdownOpen, activeItemIndex]);

    /**
     * Focus returns to the ellipsis through a flag, not from the Escape handler.
     *
     * Calling `.focus()` inline runs before React has removed the menu, so the
     * browser can move focus again in the same tick.
     */
    useEffect(() => {
      if (!isDropdownOpen && shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false;
        ellipsisButtonRef.current?.focus({ preventScroll: true });
      }
    }, [isDropdownOpen]);

    const handleMenuKeyDown = useCallback(
      (e: React.KeyboardEvent, index: number) => {
        // The item under the pointer is the one the keys act from.
        if (activeItemIndex !== index) setActiveItemIndex(index);
        // A key is the keyboard taking over: the ring comes back.
        setPointerOpen(false);
        if (e.key === "Tab") {
          // Moved by hand: natively, Tab continued from the portal at the end
          // of <body>. Shift+Tab returns to the trigger, Tab goes on to the tab
          // stop after it; with nothing after it, the trigger again.
          e.preventDefault();
          const trigger = ellipsisButtonRef.current;
          const menu = (e.currentTarget as HTMLElement).closest(`[data-breadcrumb-dropdown-id="${dropdownId}"]`);
          const next = !e.shiftKey && trigger ? nextTabStopAfter(trigger, menu) : null;
          setDropdownOpen(false);
          if (next) next.focus();
          else shouldRestoreFocusRef.current = true;
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          (e.currentTarget as HTMLElement).click();
          return;
        }
        onMenuKeyDown(e);
      },
      [activeItemIndex, setActiveItemIndex, onMenuKeyDown, dropdownId, setDropdownOpen],
    );


    const iconSizeProps = useMemo(() => {
      if (typeof iconSize === "number") {
        return { style: { width: iconSize, height: iconSize } };
      }
      return { className: iconSize };
    }, [iconSize]);

    const renderSeparator = useCallback(
      (key: string) => (
        <li key={key} role="presentation" aria-hidden="true" className={mergedClasses.separator || undefined}>
          {separator || <ChevronRightIcon {...iconSizeProps} className={cn(MIRROR_IN_RTL, iconSizeProps.className)} />}
        </li>
      ),
      [separator, mergedClasses.separator, iconSizeProps],
    );

    const renderItem = useCallback(
      (item: BreadcrumbItem, _index: number, isLast: boolean) => {
        const isActive = isLast;
        const isDisabled = !!item.disabled;
        const isClickable = !isDisabled && (!!item.onClick || !!onItemClick);

        const content = <BreadcrumbItemContent item={item} iconClassName={mergedClasses.itemIcon} />;

        const mergedTooltipProps = showTooltips && item.tooltip
          ? { ...defaultTooltipProps, ...item.tooltipProps }
          : null;

        const wrapWithTooltip = (el: React.ReactElement, key: string) => {
          if (mergedTooltipProps) {
            return (
              <CrumbTooltip
                key={key}
                className={unstyled ? undefined : BREADCRUMB_TOOLTIP_WRAPPER}
                content={item.tooltip}
                side={mergedTooltipProps.side ?? tooltipSide}
                sideOffset={mergedTooltipProps.sideOffset ?? tooltipOffset}
                maxWidth={mergedTooltipProps.maxWidth}
                delayDuration={mergedTooltipProps.delayDuration}
                showArrow={mergedTooltipProps.showArrow}
              >
                {el}
              </CrumbTooltip>
            );
          }
          return <li key={key}>{el}</li>;
        };

        if (item.href && !isDisabled) {
          return wrapWithTooltip(
            <a
              href={item.href}
              className={mergedClasses.linkAndItem || undefined}
              onClick={(e) => {
                if (item.onClick || onItemClick) handleItemClick(item, e);
              }}
              aria-current={isActive ? "page" : undefined}
              data-state={isActive ? "active" : "inactive"}
              data-disabled={isDisabled || undefined}
            >
              {content}
            </a>,
            item.id,
          );
        }

        if (isActive) {
          return wrapWithTooltip(
            <span
              className={mergedClasses.item || undefined}
              aria-current="page"
              data-state="active"
            >
              {content}
            </span>,
            item.id,
          );
        }

        return wrapWithTooltip(
          <button
            type="button"
            disabled={isDisabled}
            tabIndex={isDisabled ? -1 : 0}
            className={mergedClasses.item || undefined}
            onClick={() => handleItemClick(item)}
            data-state="inactive"
            data-disabled={isDisabled || undefined}
            data-clickable={isClickable || undefined}
            aria-disabled={isDisabled || undefined}
          >
            {content}
          </button>,
          item.id,
        );
      },
      [
        mergedClasses,
        unstyled,
        onItemClick,
        handleItemClick,
        showTooltips,
        tooltipSide,
        tooltipOffset,
        defaultTooltipProps,
      ],
    );

    const renderEllipsis = useCallback(() => {
      const mergedEllipsisTp = { ...defaultTooltipProps, ...ellipsisTooltipProps };

      const ellipsisButton = (
        <button
          ref={ellipsisButtonRef}
          type="button"
          onPointerDown={handleEllipsisPointerDown}
          onClick={handleEllipsisClick}
          onKeyDown={handleEllipsisKeyDown}
          className={mergedClasses.ellipsisTrigger || undefined}
          aria-expanded={isDropdownOpen}
          aria-haspopup="menu"
          aria-controls={isDropdownOpen ? dropdownId : undefined}
          aria-label={ellipsisAriaLabel}
        >
          {ellipsisIcon ?? <DefaultEllipsisIcon {...iconSizeProps} />}
        </button>
      );

      const wrappedEllipsisButton =
        showTooltips && ellipsisTooltip && !isDropdownOpen ? (
          <Tooltip
            className={unstyled ? undefined : BREADCRUMB_TOOLTIP_WRAPPER}
            content={ellipsisTooltip}
            side={mergedEllipsisTp.side ?? tooltipSide}
            sideOffset={mergedEllipsisTp.sideOffset ?? tooltipOffset}
            maxWidth={mergedEllipsisTp.maxWidth}
            delayDuration={mergedEllipsisTp.delayDuration}
            showArrow={mergedEllipsisTp.showArrow}
          >
            {ellipsisButton}
          </Tooltip>
        ) : (
          ellipsisButton
        );

      return (
        <li key="ellipsis" className={mergedClasses.ellipsis || undefined}>
          {wrappedEllipsisButton}
          {/* Closed, it stays mounted (hidden) only under keepMounted, which did nothing before run I. */}
          {(isDropdownOpen || keepMounted) && (
            <DropdownPortal
              isOpen={isDropdownOpen}
              pointerOpen={pointerOpen}
              buttonRef={ellipsisButtonRef}
              dropdownId={dropdownId}
              dropdownClassName={mergedClasses.content}
              dropdownItemClassName={mergedClasses.collapsedItem}
              iconClassName={mergedClasses.itemIcon}
              collapsedItems={collapsedItems}
              position={dropdownSide}
              zIndex={dropdownZIndex}
              gap={dropdownOffset}
              onItemClick={handleItemClick}
              onMenuKeyDown={handleMenuKeyDown}
              setMenuItemRef={setMenuItemRef}
              menuItemRefs={menuItemRefs}
              portalContainer={portalContainer}
              keepMounted={keepMounted}
              ellipsisAriaLabel={ellipsisAriaLabel}
            />
          )}
        </li>
      );
    }, [
      mergedClasses,
      unstyled,
      isDropdownOpen,
      pointerOpen,
      collapsedItems,
      handleEllipsisPointerDown,
      handleEllipsisClick,
      handleEllipsisKeyDown,
      handleItemClick,
      handleMenuKeyDown,
      setMenuItemRef,
      ellipsisIcon,
      iconSizeProps,
      showTooltips,
      tooltipSide,
      tooltipOffset,
      ellipsisTooltip,
      ellipsisTooltipProps,
      defaultTooltipProps,
      dropdownSide,
      dropdownZIndex,
      dropdownId,
      ellipsisAriaLabel,
      portalContainer,
      keepMounted,
    ]);

    const renderedItems = useMemo(() => {
      const result: React.ReactNode[] = [];

      if (shouldTruncate) {
        result.push(renderItem(visibleItems[0], 0, false));
        result.push(renderSeparator("sep-0"));
        result.push(renderEllipsis());

        visibleItems.slice(1).forEach((item, idx) => {
          const isLast = idx === visibleItems.length - 2;
          result.push(renderSeparator(`sep-${idx + 1}`));
          result.push(renderItem(item, idx + 1, isLast));
        });
      } else {
        visibleItems.forEach((item, idx) => {
          const isLast = idx === visibleItems.length - 1;
          if (idx > 0) {
            result.push(renderSeparator(`sep-${idx}`));
          }
          result.push(renderItem(item, idx, isLast));
        });
      }

      return result;
    }, [shouldTruncate, visibleItems, renderItem, renderSeparator, renderEllipsis]);

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={cn(mergedClasses.root, className) || undefined}
        style={style}
        data-truncated={shouldTruncate || undefined}
        data-dropdown-open={isDropdownOpen || undefined}
        {...rest}
      >
        <ol className={mergedClasses.list || undefined}>{renderedItems}</ol>
      </nav>
    );
  },
);

Breadcrumb.displayName = "Breadcrumb";

export default Breadcrumb;
