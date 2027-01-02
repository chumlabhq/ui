import { useRef, useEffect, useId, forwardRef, memo, useMemo, useCallback, useState, isValidElement, cloneElement } from "react";
import { flushSync } from "react-dom";
import { physicalSide } from "./utils/side.js";
import { computeAnchoredPosition, readViewport } from "../../utils/anchoredPosition.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";
import { useLayer } from "../../utils/layers.js";
import type { ReactNode, KeyboardEvent, RefObject, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, FocusEvent as ReactFocusEvent } from "react";
import type { CascadingOption, CascadingDropdownProps, CascadingDropdownClasses } from "./utils/types.js";
import { useCascadingDropdown } from "./utils/useCascadingDropdown.js";
import { ChevronDownIcon, ChevronRightIcon, CheckIcon, ClearIcon as ClearIconDefault, SearchIcon as SearchIconDefault } from "./utils/icons.js";
import { cn } from "../../utils/scopedCn.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { isBrowser, isRtl, pointerMoved, MIRROR_IN_LTR, MIRROR_IN_RTL, TEXT_DIRECTION_FROM_CONTENT, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";
import { motionSafeClasses } from "../../utils/classLayers.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { useInertPropWarning } from "../../utils/useInertPropWarning.js";
import MenuSurface from "../../utils/menu/MenuSurface.js";
import { focusAndReveal } from "../../utils/focusAndReveal.js";
import { setRef } from "../../utils/mergeRefs.js";
import { focusTriggerOnMouseDown } from "../../utils/menu/focusTriggerOnMouseDown.js";
import { FormValue, SuccessStatus, ErrorAlert } from "../../utils/FormValue.js";
import {
  DEFAULT_CASCADINGDROPDOWN_CLASSES,
  UNSTYLED_CASCADINGDROPDOWN_CLASSES,
  CASCADING_SUBCONTENT_FIT,
} from "./utils/constants.js";

/**
 * Cancels the focus ring while a pointer is driving the menu.
 *
 * Hovering a row focuses it (the roving focus follows the highlight), and that
 * programmatic focus inherits whatever modality the browser last saw: Chromium
 * and WebKit both matched `:focus-visible` on a hovered row, and on a trigger
 * a click or a tap had focused. A pointer user did not ask for a ring — the
 * highlight is already there — and the first key pressed drops this class and
 * brings the ring back. Breadcrumb's `POINTER_OPEN_ITEM`, for the same reason.
 */
const POINTER_NAV = "focus-visible:ring-0";

/** How long a mouse may be off a stacked submenu before it closes, in ms: the hook's own hover delay. */
const STACKED_SUBMENU_LEAVE_DELAY = 150;

/**
 * `POINTER_NAV` for the default trigger, whose focus-visible state also turns
 * its border transparent to make way for the ring.
 *
 * With the ring cancelled and the border still cleared, a clicked trigger —
 * Chromium reports it as `:focus-visible` — lost its outline altogether: an
 * open menu hung under bare text in dark mode. Dropping the trigger's
 * focus-visible border classes leaves whatever border it has unfocused,
 * error and success colours included.
 */
function pointerNavTrigger(className: string): string {
  return cn(
    className
      .split(/\s+/)
      .filter((token) => !/^focus-visible:(!)?border-/.test(token))
      .join(" "),
    POINTER_NAV,
  );
}

/**
 * A custom `searchIcon`, with the slot the consumer set for this panel.
 *
 * The icon is one prop shared by both panels, and it used to replace the
 * slot's default icon outright: a consumer who set `subSearchIcon` to size the
 * submenu's icon down got the menu's icon at the menu's size. The slot's
 * classes now reach the custom icon too, merged over its own, but only when
 * the consumer set that slot — the library's default never restyles their
 * element.
 */
function withIconSlot(icon: ReactNode, slot: string | undefined): ReactNode {
  if (!slot || !isValidElement<{ className?: string }>(icon)) return icon;
  return cloneElement(icon, { className: cn(icon.props.className, slot) });
}

/**
 * Whether the focus is still this dropdown's to move when its menu closes.
 *
 * A menu closed by a press on another dropdown's trigger had already lost the
 * focus to that trigger, and taking it back left the new menu open with the
 * focus — and the keyboard, and a focus ring — on the old one. Escape then
 * went to the closed dropdown and ArrowDown reopened it. Only a focus that is
 * nowhere (the menu item that held it was unmounted) or still on our own
 * trigger or in our own surfaces is ours to return.
 */
function focusIsOurs(trigger: HTMLElement | null): boolean {
  if (!trigger) return false;
  const active = trigger.ownerDocument.activeElement;
  if (!active || active === trigger.ownerDocument.body || active === trigger) return true;
  return !active.isConnected || !!active.closest("[data-cascading-submenu], [data-cascading-menu]");
}

const SubmenuItem = memo(function SubmenuItem({
  option,
  isSelected,
  isFocused,
  parentValue,
  index,
  selectionMode,
  classes,
  showSelectedIcon,
  selectedIcon,
  checkboxIcon,
  onSelect,
  onHover,
  pointerNav,
}: {
  pointerNav: boolean;
  option: CascadingOption;
  isSelected: boolean;
  isFocused: boolean;
  parentValue: string;
  index: number;
  selectionMode: "single" | "multi";
  classes: Required<CascadingDropdownClasses>;
  showSelectedIcon: boolean;
  selectedIcon?: ReactNode;
  checkboxIcon?: ReactNode;
  onSelect: () => void;
  onHover: (index: number) => void;
}) {
  const combinedClassName = cn(
    classes.subItem,
    pointerNav && POINTER_NAV,
  );

  const combinedCheckboxClassName = cn(
    classes.itemControl,
  );
  const checkboxState = isSelected ? "checked" : "unchecked";

  return (
    <div
      id={`${parentValue}-submenu-option-${index}`}
      // A one-of-many choice is a radio, as the top-level leaves already are;
      // announced as checkboxes, a single-select submenu read as independent
      // toggles.
      role={selectionMode === "multi" ? "menuitemcheckbox" : "menuitemradio"}
      tabIndex={option.disabled ? undefined : isFocused ? 0 : -1}
      aria-checked={isSelected}
      aria-disabled={option.disabled}
      className={combinedClassName || undefined}
      data-selected={isSelected || undefined}
      data-highlighted={isFocused || undefined}
      data-disabled={option.disabled || undefined}
      onClick={onSelect}
      onMouseMove={option.disabled ? undefined : () => { if (pointerMoved() && !isFocused) onHover(index); }}
    >
      {selectionMode === "multi" && (
        <span
          className={combinedCheckboxClassName || undefined}
          data-state={checkboxState}
          data-checked={isSelected || undefined}
        >
          {isSelected &&
            (checkboxIcon || <CheckIcon className="w-full h-full" />)}
        </span>
      )}
      <span className="flex-1 truncate">{option.content || option.label}</span>
      {selectionMode === "single" &&
        isSelected &&
        showSelectedIcon &&
        (selectedIcon || <CheckIcon className={classes.itemIndicator || undefined} />)}
    </div>
  );
});

interface MenuItemProps {
  option: CascadingOption;
  isFocused: boolean;
  isTabStop: boolean;
  isSelected: boolean;
  hasSubmenu: boolean;
  isSubmenuOpen: boolean;
  dropdownId: string;
  index: number;
  classes: Required<CascadingDropdownClasses>;
  showSelectedIcon: boolean;
  selectedIcon?: ReactNode;
  onHover: (option: CascadingOption, index: number) => void;
  onClick: (option: CascadingOption) => void;
  /** Set only while the submenu is open, so the reference always resolves. */
  submenuId?: string;
  /**
   * Where the row's submenu opens: beside it (a logical side, the chevron
   * pointing there, mirrored in RTL) or under or over it, where the chevron
   * points down or up.
   */
  submenuSide: "start" | "end" | "bottom" | "top";
  onPointerDown: (option: CascadingOption) => void;
  /** A pointer is driving the menu: no focus ring (`POINTER_NAV`). */
  pointerNav: boolean;
  /** A parent whose submenu holds part of the current value. */
  hasSelection: boolean;
}

/**
 * The submenu anchors to this element; only the open item receives the ref.
 *
 * `forwardRef`, not a `ref` prop: React 18 never passes `ref` to a function
 * component, so on 18 the anchor stayed null and the submenu opened at 0,0
 * with an opacity that never reached 1.
 */
const MenuItem = memo(forwardRef<HTMLDivElement, MenuItemProps>(function MenuItem({
  option,
  isFocused,
  isTabStop,
  isSelected,
  hasSubmenu,
  isSubmenuOpen,
  dropdownId,
  index,
  classes,
  showSelectedIcon,
  selectedIcon,
  onHover,
  onClick,
  submenuId,
  submenuSide,
  onPointerDown,
  pointerNav,
  hasSelection,
}, ref) {
  // Stacked under (or over) its row, a submenu has no inline side: a chevron
  // still pointing sideways pointed where nothing opened (every submenu on a
  // phone, "Full Width" at 768).
  const chevronDirection =
    submenuSide === "bottom"
      ? "rotate-90"
      : submenuSide === "top"
        ? "-rotate-90"
        : submenuSide === "start"
          ? MIRROR_IN_LTR
          : MIRROR_IN_RTL;
  const combinedClassName = cn(
    classes.item,
    pointerNav && POINTER_NAV,
  );

  return (
    <div
      ref={ref}
      id={`${dropdownId}-option-${index}`}
      role={hasSubmenu ? "menuitem" : "menuitemradio"}
      tabIndex={option.disabled ? undefined : isTabStop ? 0 : -1}
      aria-haspopup={hasSubmenu ? "menu" : undefined}
      aria-expanded={hasSubmenu ? isSubmenuOpen : undefined}
      aria-controls={hasSubmenu && isSubmenuOpen ? submenuId : undefined}
      aria-checked={!hasSubmenu ? isSelected : undefined}
      aria-disabled={option.disabled}
      className={combinedClassName || undefined}
      data-selected={isSelected || undefined}
      data-highlighted={isFocused || undefined}
      data-disabled={option.disabled || undefined}
      data-has-submenu={hasSubmenu || undefined}
      // Reopening a single-select menu said nothing about which category the
      // value came from; the row that holds it says so now.
      data-has-selection={hasSelection || undefined}
      onMouseMove={() => { if (pointerMoved() && !isFocused) onHover(option, index); }}
      onClick={() => onClick(option)}
      onPointerDown={() => onPointerDown(option)}
    >
      <span className="flex-1 truncate">{option.content || option.label}</span>
      {hasSubmenu && <ChevronRightIcon className={cn(chevronDirection, classes.itemIcon)} />}
      {isSelected &&
        showSelectedIcon &&
        (selectedIcon || <CheckIcon className={classes.itemIndicator || undefined} />)}
    </div>
  );
}));

const Submenu = memo(function Submenu({
  parent,
  options,
  selectedValues,
  focusedIndex,
  loading,
  classes,
  emptyContent,
  loadingContent,
  showSelectedIcon,
  selectedIcon,
  checkboxIcon,
  onItemClick,
  onItemHover,
  onMouseEnter,
  onMouseLeave,
  onPointerLeave,
  showSearch,
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  searchAriaLabel,
  searchIcon,
  isSearching,
  submenuSearchInputClass,
  submenuSearchInputElementClass,
  submenuSearchIconClass,
  customIconSlot,
  anchor,
  side,
  zIndex,
  portalContainer,
  menuId,
  pointerNav,
  failed,
  failedContent,
  surfaceRef,
  stack,
  keepSide = false,
  stacked = false,
}: {
  /** Drawn, or about to be, under or over its row rather than beside it. */
  stacked?: boolean;
  /**
   * Under its row, never on the other side, when the side asked for has no
   * room: see `fullWidth`.
   */
  keepSide?: boolean;
  /**
   * Under or over its row, with the room it may take, when the menu sits
   * above its trigger: see `SubmenuStack`.
   */
  stack: SubmenuStack | null;
  pointerNav: boolean;
  /** The last load of this parent's children rejected. */
  failed: boolean;
  /** What to say in place of the children when it did: the field's own error message. */
  failedContent: ReactNode;
  /** The positioned surface, whose `data-side` says where it was placed. */
  surfaceRef: RefObject<HTMLDivElement | null>;
  parent: CascadingOption;
  options: CascadingOption[];
  selectedValues: string[];
  focusedIndex: number;
  loading: boolean;
  classes: Required<CascadingDropdownClasses>;
  emptyContent: ReactNode;
  loadingContent: ReactNode;
  showSelectedIcon: boolean;
  selectedIcon?: ReactNode;
  checkboxIcon?: ReactNode;
  onItemClick: (parent: CascadingOption, option: CascadingOption) => void;
  onItemHover: (index: number) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  /** The mouse leaving the submenu: closes it when it is stacked over the rows after its row. */
  onPointerLeave?: (event: ReactPointerEvent<HTMLElement>) => void;
  showSearch?: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  searchIcon?: ReactNode;
  isSearching?: boolean;
  submenuSearchInputClass?: string;
  submenuSearchInputElementClass?: string;
  submenuSearchIconClass?: string;
  /** The consumer's own `subSearchIcon` (or `searchIcon`) slot, for a custom icon. */
  customIconSlot?: string;
  /** The menu item the submenu opens from. */
  anchor: RefObject<HTMLDivElement | null>;
  side: "left" | "right";
  zIndex: number;
  portalContainer?: HTMLElement | null;
  menuId: string;
}) {
  const selectionMode = parent.selectionMode || "single";

  return (
    // Portalled and anchored, like every other floating surface: an absolutely
    // positioned child of the menu item gets no clamp and no flip, and runs off
    // the frame at 1024 and out of the viewport at 320. Leaving the parent
    // menu's subtree is also what lets its search field and its status messages
    // carry their own roles — inside a `menu` they are unallowed children.
    <MenuSurface
      ref={surfaceRef}
      trigger={anchor}
      isOpen
      side={stack ? stack.side : side}
      forceSide={!!stack || keepSide}
      // At 320 px neither side holds a submenu beside a full-width menu, and
      // the clamp put it back over the row that opened it.
      belowWhenInlineFails
      // Capped to the room it has, and the panel scrolls inside the cap: under
      // its row at 320x700 the submenu ran 82 px past the bottom of the
      // viewport, where a fixed surface cannot be scrolled to.
      fitAvailableHeight
      style={{
        display: "flex",
        flexDirection: "column",
        ...(stack ? { minWidth: stack.minWidth, ...(stack.maxHeight === undefined ? {} : { maxHeight: stack.maxHeight }) } : {}),
      }}
      // None under or over its row: the 4 px left a strip of the next row
      // showing, and a pointer crossing it on the way into the submenu
      // opened that row's submenu instead (V-1).
      gap={stacked ? 0 : 4}
      zIndex={zIndex}
      portalContainer={portalContainer}
      matchTriggerWidth={false}
      // Announced, like the panels the searchable dropdowns portal: the search
      // field is portalled content and a role-less div tells a screen-reader
      // user nothing about what it belongs to (portal-semantics.contract).
      role="group"
      aria-label={`${parent.label} submenu`}
      className={classes.subPositioner || undefined}
      // The outside-click, scroll-lock and focus checks look for this: the
      // submenu is portalled, so `menu.contains(target)` cannot find it.
      data-cascading-submenu=""
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onPointerLeave={onPointerLeave}
    >
      <div className={cn(classes.subContent, CASCADING_SUBCONTENT_FIT) || undefined}>
        {showSearch && (
          <div className={submenuSearchInputClass || classes.searchControl || undefined}>
            {searchIcon
              ? withIconSlot(searchIcon, customIconSlot)
              : <SearchIconDefault className={cn(submenuSearchIconClass || classes.searchIcon) || undefined} />}
            <input
              type="text"
              value={searchQuery || ""}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder={searchPlaceholder || "Search..."}
              className={cn(submenuSearchInputElementClass || classes.searchInput, TEXT_DIRECTION_FROM_CONTENT)}
              aria-label={searchAriaLabel || "Search submenu"}
              aria-autocomplete="list"
            />
          </div>
        )}
        {/* The panel is not the menu. A `menu` owns menu items, and the search
            field and the loading and empty messages are neither. */}
        {loading || isSearching ? (
          <div role="status" className={classes.loading || undefined}>{loadingContent}</div>
        ) : options.length === 0 && failed ? (
          // Not the empty content: "No options found" about children that
          // failed to load told the user there were none. No role either — the
          // field's own alert already announces the message.
          failedContent ? <div className={classes.empty || undefined} data-error="">{failedContent}</div> : null
        ) : options.length === 0 ? (
          <div role="status" className={classes.empty || undefined}>{emptyContent}</div>
        ) : null}
        <div id={menuId} role="menu" aria-label={`${parent.label} submenu`}>
          {loading || isSearching
            ? null
            : options.map((option, index) => (
                <SubmenuItem
                  key={option.value}
                  option={option}
                  isSelected={selectedValues.includes(option.value)}
                  isFocused={index === focusedIndex}
                  parentValue={parent.value}
                  index={index}
                  selectionMode={selectionMode}
                  classes={classes}
                  showSelectedIcon={showSelectedIcon}
                  selectedIcon={selectedIcon}
                  checkboxIcon={checkboxIcon}
                  onSelect={() => onItemClick(parent, option)}
                  onHover={onItemHover}
                  pointerNav={pointerNav}
                />
              ))}
        </div>
      </div>
    </MenuSurface>
  );
});

/**
 * Where a submenu with no room beside its row goes when there is not room
 * for all of it under the row either.
 *
 * Under its row, as it otherwise would, it ran on down over the rest of the
 * menu and over the trigger that opened it: on a phone with the field in the
 * lower half of the screen, the field you were choosing for was hidden while
 * you chose. Under the row it now stops short of the trigger; when that
 * leaves it less room than above the row, it opens above the row instead.
 *
 * The same holds for a menu under its trigger, with the bottom of the screen
 * in place of the trigger: a row near it got a submenu one row tall
 * ("Home & Garden" at 390x664, 54 px) while the screen above the row was
 * free. Over its row it stops short of the trigger and of the menu's search
 * field, both of which it would otherwise hide.
 */
interface SubmenuStack {
  side: "top" | "bottom";
  /** The room it has on that side. */
  maxHeight?: number;
  /** The row's width, which the fallback below a row always had. */
  minWidth: number;
}

/** The gap `MenuSurface` leaves between a submenu and its row. */
const SUBMENU_GAP = 4;
/** The viewport margin `computeAnchoredPosition` keeps. */
const VIEWPORT_MARGIN = 8;
/** What a submenu is assumed to measure before one has been drawn. */
const SUBMENU_WIDTH_GUESS = 180;

type RenderTrigger = NonNullable<CascadingDropdownProps["renderTrigger"]>;

/**
 * `renderTrigger`, called by a component rather than inline.
 *
 * A render prop is a component in all but name, and calling it inline handed
 * the trigger's handlers to a plain function during the parent's render: the
 * hooks lint reads that as a function that may call them there, and the key
 * handler writes `pointerRef`. As props of an element they are what they are,
 * handlers React calls on events. Nothing reaches the DOM from this layer.
 */
function CustomTrigger({
  render,
  triggerProps,
  state,
}: {
  render: RenderTrigger;
  triggerProps: Parameters<RenderTrigger>[0];
  state: Parameters<RenderTrigger>[1];
}) {
  return <>{render(triggerProps, state)}</>;
}

/**
 * Component: CascadingDropdown
 *
 * Purpose:
 * A multi-level dropdown menu with nested submenus for hierarchical data.
 * Supports single and multi-select per level, async child loading, and
 * search with debounce for both menu and submenu levels.
 *
 * AI Usage Guidelines:
 * - Pass `options` with nested `children` for static data
 * - Use `loadChildren` + `hasChildren: true` for async child loading
 * - Use `showMenuSearch` / `showSubmenuSearch` for search bars
 * - Use `searchMenu` / `searchSubmenu` for server-side search
 * - Value shape: `{ parentValue: "child" | string[] }`
 *
 * Behavior:
 * - Menu renders via portal to avoid overflow clipping
 * - Children are cached after first load
 * - Search uses useEffect-based debounce with version tracking
 *
 * Reference:
 * - CASCADINGDROPDOWN.ai.md (this directory) — full AI knowledge doc
 * - src/pages/demo/CascadingDropdownDemo.tsx — live demo
 */
const CascadingDropdown = forwardRef<HTMLButtonElement, CascadingDropdownProps>(
  (
    {
      options = [],
      value,
      defaultValue,
      onValueChange,
      loadChildren,
      onLoadError,
      open,
      defaultOpen,
      onOpenChange,
      onBlur,
      onFocus,
      onKeyDown: onKeyDownProp,
      id,
      name,
      placeholder = "Select an option",
      disabled = false,
      error = false,
      errorMessage,
      label,
      description,
      success = false,
      successMessage,
      required = false,
      emptyContent = "No options found",
      loadingContent = "Loading...",
      shimmerCount: rawShimmerCount = 5,
      loading: externalLoading = false,
      clearable = false,
      showChevron = true,
      showSelectedIcon = true,
      selectedIcon,
      checkboxIcon,
      fullWidth = false,
      submenuSide = "end",
      dropdownSide = "bottom",
      closeOnSelect = true,
      classes: classesProp,
      unstyled = false,
      lockScroll = false,
      portalContainer,
      dropdownZIndex: dropdownZIndexProp,
      dropdownOffset = 4,
      keepMounted = false,
      className,
      style,
      clearIcon,
      renderTrigger,
      showMenuSearch = false,
      showSubmenuSearch = false,
      menuSearchPlaceholder = "Search...",
      submenuSearchPlaceholder = "Search...",
      searchMenu,
      searchSubmenu,
      searchDebounce = 300,
      searchIcon,
      menuSearchAriaLabel = "Search menu",
      submenuSearchAriaLabel = "Search submenu",
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    ref,
  ) => {
    const dropdownZIndex = useLayer(dropdownZIndexProp);

    // `loadChildrenForOption` runs only for an option whose `hasChildren` is
    // set, so a loader over options that never set it is silently inert. No
    // union can express a constraint on the consumer's own data.
    //
    // Not while `options` is empty: a menu whose options are still loading —
    // the docs' two async examples mount with `[]` — has declared nothing yet,
    // and warned twice on every page load. The check runs when they arrive.
    useInertPropWarning(options.length > 0 ? loadChildren : undefined, options);

    const shimmerCount = Math.min(Math.max(0, rawShimmerCount), 50);
    const prefersReducedMotion = useReducedMotion();
    const baseClassesRaw = unstyled ? UNSTYLED_CASCADINGDROPDOWN_CLASSES : DEFAULT_CASCADINGDROPDOWN_CLASSES;
    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);

    const mergedClasses: Required<CascadingDropdownClasses> = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        control: mergeSlot(baseClasses.control, classesProp?.control),
        trigger: mergeSlot(baseClasses.trigger, classesProp?.trigger),
        value: mergeSlot(baseClasses.value, classesProp?.value),
        content: mergeSlot(baseClasses.content, classesProp?.content),
        item: mergeSlot(baseClasses.item, classesProp?.item),
        subContent: mergeSlot(baseClasses.subContent, classesProp?.subContent),
        subPositioner: mergeSlot(baseClasses.subPositioner, classesProp?.subPositioner),
        subItem: mergeSlot(baseClasses.subItem, classesProp?.subItem),
        label: mergeSlot(baseClasses.label, classesProp?.label),
        message: mergeSlot(baseClasses.message, classesProp?.message),
        description: mergeSlot(baseClasses.description, classesProp?.description),
        icon: mergeSlot(baseClasses.icon, classesProp?.icon),
        itemIcon: mergeSlot(baseClasses.itemIcon, classesProp?.itemIcon),
        itemIndicator: mergeSlot(baseClasses.itemIndicator, classesProp?.itemIndicator),
        itemControl: mergeSlot(baseClasses.itemControl, classesProp?.itemControl),
        empty: mergeSlot(baseClasses.empty, classesProp?.empty),
        clearTrigger: mergeSlot(baseClasses.clearTrigger, classesProp?.clearTrigger),
        loading: mergeSlot(baseClasses.loading, classesProp?.loading),
        loadingItem: mergeSlot(baseClasses.loadingItem, classesProp?.loadingItem),
        searchControl: mergeSlot(baseClasses.searchControl, classesProp?.searchControl),
        searchInput: mergeSlot(baseClasses.searchInput, classesProp?.searchInput),
        searchIcon: mergeSlot(baseClasses.searchIcon, classesProp?.searchIcon),
        subSearchControl: mergeSlot(baseClasses.subSearchControl || baseClasses.searchControl, classesProp?.subSearchControl ?? classesProp?.searchControl),
        subSearchInput: mergeSlot(baseClasses.subSearchInput || baseClasses.searchInput, classesProp?.subSearchInput ?? classesProp?.searchInput),
        subSearchIcon: mergeSlot(baseClasses.subSearchIcon || baseClasses.searchIcon, classesProp?.subSearchIcon ?? classesProp?.searchIcon),
      }),
      [classesProp, baseClasses],
    );

    const generatedId = useId();
    const dropdownId = id || name || generatedId;
    const menuId = `${dropdownId}-menu`;
    const submenuId = `${dropdownId}-submenu`;
    const triggerId = id ?? `${dropdownId}-trigger`;
    const errorId = `${dropdownId}-error`;
    const successId = `${dropdownId}-success`;
    const descriptionId = `${dropdownId}-description`;

    const containerRef = useRef<HTMLDivElement>(null);
    /**
     * The trigger as state, as Dropdown keeps it: set by the one callback ref
     * both triggers take, so a render that needs the element — the submenu's
     * side is read from the direction it sits in — has the committed node and
     * re-runs when it changes. A ref was read during render for that, which
     * is a read React does not track.
     */
    const [triggerNode, setTriggerNode] = useState<HTMLElement | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    /** The menu item the open submenu anchors to. */
    const submenuAnchorRef = useRef<HTMLDivElement>(null);
    /**
     * The physical side a submenu beside its row is drawn on: the one it was
     * drawn on, or before any has been, the one it would be. Null under (or
     * over) its row, where it has no inline side and the side asked for stands.
     *
     * The chevrons and the arrow key took the side `submenuSide` asks for, and
     * a menu with no room there flips its submenu: "Submenu Side: Start" at
     * 768 opened its submenus on the right while every row pointed left, and
     * only ArrowLeft, pointing away from them, opened one.
     */
    const [placedInline, setPlacedInline] = useState<"left" | "right" | null>(null);
    const [submenuStack, setSubmenuStack] = useState<SubmenuStack | null>(null);
    /**
     * Under or over its row, where the submenu was last drawn, or before any
     * has been, would be: the chevrons point there. Null beside the row.
     */
    const [placedStacked, setPlacedStacked] = useState<"bottom" | "top" | null>(null);
    /** The stacked side a submenu was last drawn on, for the guess before the next opens. */
    const lastStackedRef = useRef<"bottom" | "top">("bottom");

    const {
      isOpen,
      internalValue,
      focusedIndex,
      activeSubmenu,
      submenuFocusedIndex,
      loadingChildren,
      loadedChildren,
      failedChildren,
      closeSubmenu,
      handleToggle,
      handleClose,
      handleMenuItemHover,
      handleMenuItemClick,
      handleSubmenuItemClick,
      handleSubmenuItemHover,
      handleSubmenuMouseEnter,
      handleSubmenuMouseLeave,
      handleKeyDown,
      getDisplayValue,
      isSubmenuOpen,
      filteredOptions,
      menuSearchQuery,
      onMenuSearchChange,
      submenuSearchQuery,
      onSubmenuSearchChange,
      isMenuSearching,
      isSubmenuSearching,
      getFilteredSubmenuOptions,
      clearValue,
      resetValue,
    } = useCascadingDropdown({
      options,
      value,
      defaultValue,
      disabled,
      closeOnSelect,
      onValueChange,
      loadChildren,
      onLoadError,
      open,
      defaultOpen,
      onOpenChange,
      label,
      "aria-label": ariaLabel,
      showMenuSearch,
      showSubmenuSearch,
      searchMenu,
      searchSubmenu,
      searchDebounce,
      submenuSide,
      submenuKeySide: placedInline ?? undefined,
    });

    const activeItemId =
      isOpen && focusedIndex >= 0
        ? `${dropdownId}-option-${focusedIndex}`
        : undefined;

    const prevOpenRef = useRef(false);
    const tabbingAwayRef = useRef(false);
    useEffect(() => {
      if (prevOpenRef.current && !isOpen && !tabbingAwayRef.current && focusIsOurs(triggerNode)) {
        triggerNode?.focus({ preventScroll: true });
      }
      tabbingAwayRef.current = false;
      prevOpenRef.current = isOpen;
    }, [isOpen, triggerNode]);

    /**
     * The menu and its submenu, which is no longer inside it.
     *
     * The submenu is portalled now, so `menuRef.contains` — which every one of
     * these checks used — reports a click, a scroll or a focus inside it as
     * being outside the menu entirely.
     */
    const inMenuSurface = useCallback((node: Node | null) => {
      if (!node) return false;
      if (menuRef.current?.contains(node)) return true;
      const element = node instanceof Element ? node : node.parentElement;
      return !!element?.closest("[data-cascading-submenu]");
    }, []);

    useEffect(() => {
      if (!isOpen || !isBrowser) return;
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        if (containerRef.current?.contains(target)) return;
        if (inMenuSurface(target)) return;
        handleClose();
        returnFocusAfterOutsidePress(triggerNode, event);
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [isOpen, handleClose, inMenuSurface, triggerNode]);

    useEffect(() => {
      if (!lockScroll || !isOpen || !isBrowser) return;

      const preventScroll = (e: Event) => {
        if (inMenuSurface(e.target as Node)) return;
        e.preventDefault();
      };

      window.addEventListener("wheel", preventScroll, { capture: true, passive: false });
      window.addEventListener("touchmove", preventScroll, { capture: true, passive: false });

      return () => {
        window.removeEventListener("wheel", preventScroll, { capture: true } as EventListenerOptions);
        window.removeEventListener("touchmove", preventScroll, { capture: true } as EventListenerOptions);
      };
    }, [lockScroll, isOpen, inMenuSurface]);

    // Positioning, the portal and the measuring frame all belong to
    // `MenuSurface`, the submenu included since it stopped being a child of the
    // menu item it opens from.

    const menuSearchRef = useRef<HTMLInputElement>(null);
    const pointerRef = useRef(false);
    /**
     * A pointer opened the menu or moved over it, and no key has been pressed
     * since: see `POINTER_NAV`. State, not `pointerRef`, because it styles.
     */
    const [pointerNav, setPointerNav] = useState(false);
    const openSinceMount = useRef(isOpen);

    /**
     * Moves the focus the roving tabindex was only pretending to move.
     *
     * Menu items carried `tabIndex={isFocused ? 0 : -1}` and `data-highlighted`,
     * and nothing ever called `.focus()` on them — the same defect the DatePicker
     * grid had. Focus stayed on the trigger, which is a `<button>` and so cannot
     * legally carry `aria-activedescendant` either, and the arrow-key highlight
     * was announced to nobody. axe cannot see it: every attribute is present and
     * correct in the DOM.
     *
     * Two shapes, each the right one for its case. With a filter field the field
     * keeps the focus and points at the active item, which is what the
     * searchable dropdowns do. Without one, focus moves onto the menu item
     * itself, which is the APG menu-button pattern.
     */
    useEffect(() => {
      if (!isOpen) {
        openSinceMount.current = false;
        return;
      }
      const menu = menuRef.current;
      if (!menu) return;

      const active = document.activeElement;
      const submenu = document.getElementById(submenuId);
      const into = !pointerRef.current && submenu?.querySelector<HTMLElement>('[role^="menuitem"][data-highlighted]');
      if (!into && submenu?.contains(active)) return;

      if (showMenuSearch && !into) {
        if (!inMenuSurface(active) && !openSinceMount.current) {
          if (menuSearchRef.current) focusAndReveal(menuSearchRef.current);
        }
        return;
      }

      // Paging or filtering can unmount the item that had focus, dropping the
      // browser back to <body>; that is our own re-render, not the user leaving.
      const ours =
        active === triggerNode ||
        active === null ||
        active === document.body ||
        inMenuSurface(active);
      if (!ours) return;

      const item = into || menu.querySelector<HTMLElement>('[role^="menuitem"][data-highlighted]');
      if (item && item !== active) focusAndReveal(item);
      // `externalLoading`: the items are not rendered while it is set, so a
      // highlight placed as they arrive is focused when it clears.
    }, [isOpen, focusedIndex, showMenuSearch, inMenuSurface, submenuId, submenuFocusedIndex, loadingChildren, triggerNode, externalLoading]);

    const combinedKeyDown = useCallback(
      (event: KeyboardEvent) => {
        onKeyDownProp?.(event);
        pointerRef.current = false;
        setPointerNav(false);
        if (!event.defaultPrevented) {
          if (event.key === "Tab" && isOpen) {
            tabbingAwayRef.current = true;
            triggerNode?.focus();
          }
          handleKeyDown(event);
        }
      },
      [handleKeyDown, onKeyDownProp, isOpen, triggerNode],
    );

    const handleClear = clearValue;

    /** The open submenu's positioned surface. */
    const submenuSurfaceRef = useRef<HTMLDivElement>(null);
    /** The parent whose open, under-the-row submenu the current press began on. */
    const pressedOpenBelowRef = useRef<string | null>(null);

    /**
     * Pressing the row of a submenu that opened under it closes that submenu.
     *
     * With no room beside the menu (a phone, a full-width menu at 768) the
     * submenu opens under its row and covers the rows after it. Pressing the
     * row again did nothing, so the only way to another category was to close
     * the whole menu and reopen it. Beside the row a press still only opens:
     * there the pointer reaches every other row, and a click after the hover
     * that opened it must not shut it again.
     *
     * Read at pointer-down, before the touch's compatibility mousemove opens
     * the submenu on the way to the click, which would otherwise read as
     * "already open" and close it on the tap that opened it.
     */
    const handleRowPointerDown = useCallback(
      (option: CascadingOption) => {
        const drawn = submenuSurfaceRef.current?.getAttribute("data-side");
        pressedOpenBelowRef.current =
          activeSubmenu === option.value && (drawn === "bottom" || drawn === "top")
            ? option.value
            : null;
      },
      [activeSubmenu],
    );
    const handleRowClick = useCallback(
      (option: CascadingOption) => {
        const toggle = pressedOpenBelowRef.current === option.value;
        pressedOpenBelowRef.current = null;
        if (toggle) closeSubmenu();
        else handleMenuItemClick(option);
      },
      [closeSubmenu, handleMenuItemClick],
    );

    /**
     * A mouse leaving a submenu stacked under (or over) its row closes it.
     *
     * Stacked, it covers the rows after its row: a full-width menu at 1440
     * hid Clothing and Home & Garden under Electronics' submenu, which stayed
     * open wherever the pointer went, so hovering where Clothing sits only
     * ever reached Electronics' items (V-1). Beside its row a submenu covers
     * nothing and stays open, as before. Mouse only: a touch lifting off an
     * item "leaves" it too, and a tap chooses; Escape, ArrowLeft and a second
     * press on the row already close it from the keyboard and on a phone.
     *
     * Not when the pointer goes to its own row, or into the submenu from
     * that row, and not while its search field is being typed in. A short
     * delay, so a pointer grazing the edge on its way back in keeps it.
     */
    const stackedLeaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const cancelStackedLeave = useCallback(() => {
      if (stackedLeaveRef.current === null) return;
      clearTimeout(stackedLeaveRef.current);
      stackedLeaveRef.current = null;
    }, []);
    const handleStackedPointerLeave = useCallback(
      (event: ReactPointerEvent<HTMLElement>) => {
        if (event.pointerType !== "mouse") return;
        const surface = submenuSurfaceRef.current;
        const drawn = surface?.getAttribute("data-side");
        if (!surface || (drawn !== "bottom" && drawn !== "top")) return;
        const to = event.relatedTarget;
        if (to instanceof Node && (surface.contains(to) || submenuAnchorRef.current?.contains(to))) return;
        const active = document.activeElement;
        if (active instanceof HTMLInputElement && surface.contains(active)) return;
        cancelStackedLeave();
        stackedLeaveRef.current = setTimeout(() => {
          stackedLeaveRef.current = null;
          closeSubmenu();
        }, STACKED_SUBMENU_LEAVE_DELAY);
      },
      [cancelStackedLeave, closeSubmenu],
    );
    // A pending close belongs to the submenu it was scheduled for.
    useEffect(() => cancelStackedLeave, [activeSubmenu, isOpen, cancelStackedLeave]);
    const handleStackedSubmenuEnter = useCallback(() => {
      cancelStackedLeave();
      handleSubmenuMouseEnter();
    }, [cancelStackedLeave, handleSubmenuMouseEnter]);

    const askedSide = physicalSide(submenuSide, triggerNode);
    /** The width the last submenu drawn beside its row had, for the guess. */
    const submenuWidthRef = useRef(0);
    const stackRef = useRef<SubmenuStack | null>(null);

    // Before a submenu is open: where one would go, from the same arithmetic
    // that will place it. Read a frame later, once the menu has its position.
    useEffect(() => {
      if (!isOpen || activeSubmenu || !isBrowser || !triggerNode) return;
      const frame = requestAnimationFrame(() => {
        const rowRect = menuRef.current?.querySelector<HTMLElement>("[data-has-submenu]")?.getBoundingClientRect();
        // Nothing laid out (jsdom, a hidden container): no geometry to go on.
        if (!rowRect || !rowRect.width) return;
        const { side } = computeAnchoredPosition(
          rowRect,
          { top: 0, left: 0, width: submenuWidthRef.current || SUBMENU_WIDTH_GUESS, height: 0 },
          readViewport(),
          { side: askedSide, gap: SUBMENU_GAP, forceSide: fullWidth, belowWhenInlineFails: true, rtl: isRtl(triggerNode) },
        );
        const inline = side === "left" || side === "right";
        setPlacedInline(inline ? side : null);
        setPlacedStacked(inline ? null : lastStackedRef.current);
      });
      return () => cancelAnimationFrame(frame);
    }, [isOpen, activeSubmenu, askedSide, triggerNode, filteredOptions.length, externalLoading, fullWidth]);

    // While one is open: where it was drawn, as `MenuSurface` reports it.
    const openSubmenuValue = isOpen ? activeSubmenu : null;
    /** The open submenu's measure-and-flip, for the commit its children arrive in. */
    const readSubmenuRef = useRef<((inEffect: boolean) => void) | null>(null);
    useIsomorphicLayoutEffect(() => {
      const surface = submenuSurfaceRef.current;
      if (!openSubmenuValue || !surface) return;
      const read = (inEffect: boolean) => {
        if (!surface.getBoundingClientRect().width) return;
        const side = surface.getAttribute("data-side");
        if (side === "left" || side === "right") {
          submenuWidthRef.current = surface.getBoundingClientRect().width;
          setPlacedInline(side);
          setPlacedStacked(null);
          return;
        }
        setPlacedInline(null);
        if (side === "bottom" || side === "top") {
          lastStackedRef.current = side;
          setPlacedStacked(side);
        }
        const current = stackRef.current;
        if (!current && side !== "bottom") return;
        const row = submenuAnchorRef.current?.getBoundingClientRect();
        const trigger = triggerNode?.getBoundingClientRect();
        if (!row || !trigger) return;
        const viewportHeight = readViewport().height;
        if (trigger.bottom <= 0 || trigger.top >= viewportHeight) return;
        const menuAbove = menuRef.current?.getAttribute("data-side") === "top";
        // What a submenu over its row must stop short of: the menu's own search
        // field, which it hid (the main query could not be refined without
        // closing the submenu first), and, with the menu under the trigger
        // and while it still fits short of it, the trigger itself.
        const searchBottom = showMenuSearch ? menuSearchRef.current?.parentElement?.getBoundingClientRect().bottom : undefined;
        const hardLimit = Math.max(VIEWPORT_MARGIN, searchBottom ?? 0);
        const topLimit = Math.max(hardLimit, menuAbove ? 0 : trigger.bottom + dropdownOffset);
        const below = menuAbove
          ? trigger.top - dropdownOffset - SUBMENU_GAP - row.bottom
          : viewportHeight - VIEWPORT_MARGIN - SUBMENU_GAP - row.bottom;
        const shortOfTrigger = row.top - SUBMENU_GAP - topLimit;
        // Its natural height, not the one the cap to the viewport left it:
        // under a menu that opened below the trigger it is already squeezed
        // into the room under its row, and its panel scrolls the rest.
        const panel = surface.firstElementChild;
        const needed =
          surface.getBoundingClientRect().height + (panel ? Math.max(0, panel.scrollHeight - panel.clientHeight) : 0);
        const apply = (next: SubmenuStack) => {
          stackRef.current = next;
          // Before the frame paints: drawn once over the trigger, it would
          // flash there first. A layout effect's update already is.
          if (inEffect) setSubmenuStack(next);
          else flushSync(() => setSubmenuStack(next));
        };
        if (current) {
          // Placed, it can still come up short: its labels wrap again at the
          // width it has on its new side, and "Fixed Size with Text Wrap"
          // came out 2 px taller than the room it was given, a scrollbar for
          // 2 px. Grown by what it overflows, within the same limits.
          const overflow = panel ? panel.scrollHeight - panel.clientHeight : 0;
          if (overflow <= 0.5 || current.maxHeight === undefined) return;
          const limit = current.side === "top" ? row.top - SUBMENU_GAP - hardLimit : below;
          const grown = Math.min(limit, current.maxHeight + overflow);
          if (grown > current.maxHeight + 0.5) apply({ ...current, maxHeight: grown });
          return;
        }
        if (below >= needed) return;
        // Stopping short of the trigger is worth it only while the submenu
        // fits there: the last row of a menu under a trigger low on a phone
        // had 77 px for three items, a small popup scrolling its third
        // (V-11). When neither side holds it, it runs up over the trigger as
        // far as its natural height needs, never past the search field or the
        // viewport's margin. The trigger only shows the value, and a press
        // outside the menu still closes it. (With the menu above the trigger
        // nothing changes: the trigger is not above the row.)
        const above = shortOfTrigger >= needed ? shortOfTrigger : Math.min(needed, row.top - SUBMENU_GAP - hardLimit);
        const next: SubmenuStack =
          below >= Math.min(needed, above)
            ? { side: "bottom", maxHeight: Math.max(0, below), minWidth: row.width }
            : { side: "top", maxHeight: Math.max(0, above), minWidth: row.width };
        apply(next);
      };
      read(true);
      readSubmenuRef.current = read;
      const observer = new MutationObserver(() => read(false));
      observer.observe(surface, { attributes: true, attributeFilter: ["data-side"] });
      // And as it grows some other way (a consumer's `loadingContent`, a
      // web font): the children arriving are read by the effect below, in
      // their own commit. Never from inside the observer's callback: the
      // flush resizes the surface `useAnchoredPosition` observes too, in the
      // same frame, and the browser reports "ResizeObserver loop completed
      // with undelivered notifications" as an uncaught error on `window`
      // (V-10: every async submenu on a phone). A frame later instead.
      let frame: number | null = null;
      const resizes =
        typeof ResizeObserver === "undefined"
          ? null
          : new ResizeObserver(() => {
              if (frame !== null) return;
              frame = requestAnimationFrame(() => {
                frame = null;
                read(false);
              });
            });
      resizes?.observe(surface);
      // The menu inside grows even where the surface, capped, cannot.
      const items = surface.querySelector('[role="menu"]');
      if (items) resizes?.observe(items);
      return () => {
        observer.disconnect();
        resizes?.disconnect();
        if (frame !== null) cancelAnimationFrame(frame);
        readSubmenuRef.current = null;
        stackRef.current = null;
        setSubmenuStack(null);
      };
    }, [openSubmenuValue, triggerNode, dropdownOffset, showMenuSearch]);

    // A submenu whose children load opens as a one-line "Loading..." that
    // fits under its row, and reaches the trigger when they arrive: measured
    // in the commit that renders them, so the frame they first paint in is
    // already flipped.
    const openSubmenuLoading = openSubmenuValue ? !!loadingChildren[openSubmenuValue] : false;
    const openSubmenuLoaded = openSubmenuValue ? loadedChildren[openSubmenuValue] : undefined;
    useIsomorphicLayoutEffect(() => {
      readSubmenuRef.current?.(true);
    }, [openSubmenuLoading, openSubmenuLoaded]);

    /** The logical side a submenu was drawn on, from its physical one; null until known. */
    const drawnSide: "start" | "end" | null =
      placedInline && triggerNode ? ((placedInline === "left") === isRtl(triggerNode) ? "end" : "start") : null;
    /**
     * Where the chevrons point: under or over the row when the submenu is
     * stacked there, else the logical side drawn on, once known, else the
     * asked side.
     */
    const chevronSide: "start" | "end" | "bottom" | "top" = placedStacked ?? drawnSide ?? submenuSide;

    const handleTriggerMouseDown = useCallback((event: ReactMouseEvent<HTMLElement>) => {
      if (event.button === 0) setPointerNav(true);
      focusTriggerOnMouseDown(event);
    }, []);

    /**
     * Leaving a closed dropdown ends the pointer's claim on it, so a later Tab
     * back to the trigger shows its ring. Not while open: focus moving from
     * the trigger into the menu is a blur too.
     */
    const handleTriggerBlur = useCallback(
      (event: ReactFocusEvent<HTMLElement>) => {
        if (!isOpen) setPointerNav(false);
        onBlur?.(event);
      },
      [isOpen, onBlur],
    );

    const triggerRefCallback = useCallback(
      (node: HTMLElement | null) => {
        setTriggerNode(node);
        setRef(ref, node as HTMLButtonElement | null);
      },
      [ref],
    );

    const fullWidthClass = fullWidth ? "w-full" : "";
    const displayValue = getDisplayValue();
    const hasValue = Object.keys(internalValue).length > 0;

    const getSelectedValuesForParent = (parentValue: string): string[] => {
      const selection = internalValue[parentValue];
      if (!selection) return [];
      return Array.isArray(selection) ? selection : [selection];
    };

    /** Lazily loaded children win over the static ones, as they always have. */
    const childrenOf = (option: CascadingOption): CascadingOption[] => {
      const loaded = loadedChildren[option.value] || [];
      return loaded.length > 0 ? loaded : option.children || [];
    };

    // One submenu is open at a time — `activeSubmenu` is a single value — so it
    // is rendered once rather than per item.
    const openSubmenuParent =
      filteredOptions.find((option) => option.value === activeSubmenu) ?? null;

    const selectedIndex = filteredOptions.findIndex(
      (option) =>
        !option.disabled &&
        (option.value === internalValue.root || getSelectedValuesForParent(option.value).length > 0),
    );
    const tabStopIndex =
      submenuFocusedIndex >= 0
        ? -1
        : focusedIndex >= 0
        ? focusedIndex
        : selectedIndex >= 0
          ? selectedIndex
          : filteredOptions.findIndex((option) => !option.disabled);

    // One object for both triggers. The custom one was handed its own copy of
    // this list in three components, and the copies drifted: `type="button"`
    // and CascadingDropdown's `aria-controls` reached the default trigger only.
    //
    // No `aria-required`: this trigger is a menu button, not a combobox, and
    // `group`/`button` do not support the attribute — axe reports
    // `aria-allowed-attr`, critical. The asterisk in the label is what carries
    // the requirement here; the siblings that DO declare `role="combobox"` keep
    // the attribute.
    const triggerProps = {
      type: "button" as const,
      id: triggerId,
      "aria-expanded": isOpen,
      "aria-haspopup": "true" as const,
      "aria-controls": isOpen ? menuId : undefined,
      "aria-invalid": (error || undefined) as boolean | undefined,
      "aria-describedby": [ariaDescribedBy, description && descriptionId, error && errorMessage ? errorId : undefined, success && !error && successMessage ? successId : undefined].filter(Boolean).join(" ") || undefined,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      disabled,
      onClick: handleToggle,
      onMouseDown: handleTriggerMouseDown,
      onKeyDown: combinedKeyDown,
      onFocus,
      onBlur: handleTriggerBlur,
      "data-disabled": (disabled || undefined) as true | undefined,
      "data-error": (error || undefined) as true | undefined,
      "data-valid": ((!error && success) || undefined) as true | undefined,
      "data-open": (isOpen || undefined) as true | undefined,
    };

    return (
      <div
        className={cn(mergedClasses.root, fullWidthClass, className) || undefined}
        style={style}
        data-disabled={disabled || undefined}
        data-error={error || undefined}
        data-open={isOpen || undefined}
        data-valid={(!error && success) || undefined}
        data-full-width={fullWidth || undefined}
      >
        {label && (
          <label htmlFor={triggerId} className={mergedClasses.label || undefined}>
            {label}
            {required && <span aria-hidden="true"> *</span>}
          </label>
        )}

        {description && (
          <div id={descriptionId} className={mergedClasses.description || undefined}>{description}</div>
        )}

        <div
          ref={containerRef}
          className={cn(mergedClasses.control) || undefined}
        >
          {renderTrigger ? (
            <CustomTrigger
              render={renderTrigger}
              triggerProps={{ ...triggerProps, ref: triggerRefCallback }}
              state={{ isOpen, displayValue, placeholder }}
            />
          ) : (
            <button
              ref={triggerRefCallback}
              {...triggerProps}
              className={(pointerNav ? pointerNavTrigger(mergedClasses.trigger) : cn(mergedClasses.trigger)) || undefined}
            >
              <span
                className={mergedClasses.value || undefined}
                // The whole selection, for a value the trigger truncates: six
                // countries from two regions were cut to four, with no way to
                // read the rest short of reopening the menu.
                title={displayValue || undefined}
              >
                {/* Isolated, so an English placeholder in an RTL page keeps its
                    ellipsis at its own end ("…Select option" otherwise); the
                    span keeps the page's direction for alignment. */}
                <bdi>{displayValue || placeholder}</bdi>
              </span>
              {showChevron && (
                <ChevronDownIcon
                  className={cn(mergedClasses.icon, isOpen && "rotate-180") || undefined}
                />
              )}
            </button>
          )}

          {clearable && hasValue && (
            <button
              type="button"
              aria-label="Clear selection"
              className={mergedClasses.clearTrigger || undefined}
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
                triggerNode?.focus({ preventScroll: true });
              }}
            >
              {clearIcon ?? <ClearIconDefault className="w-4 h-4" />}
            </button>
          )}

          {(isOpen || keepMounted) && (
            <MenuSurface
              ref={menuRef}
              trigger={triggerNode}
              isOpen={isOpen}
              side={dropdownSide}
              gap={dropdownOffset}
              zIndex={dropdownZIndex}
              portalContainer={portalContainer}
              keepMounted={keepMounted}
              fitAvailableHeight
              onKeyDown={combinedKeyDown}
              onPointerMove={() => {
                pointerRef.current = true;
                setPointerNav(true);
              }}
              // Announced even though it is no longer the menu: the search
              // field is portalled content and needs a container that says what
              // it belongs to (portal-semantics.contract).
              role="group"
              aria-label={typeof label === "string" ? label : ariaLabel || "Options"}
              className={mergedClasses.content || undefined}
              data-cascading-menu=""
            >
              {showMenuSearch && (
                <div className={mergedClasses.searchControl || undefined}>
                  {searchIcon
                    ? withIconSlot(searchIcon, classesProp?.searchIcon && mergedClasses.searchIcon)
                    : <SearchIconDefault className={cn(mergedClasses.searchIcon) || undefined} />}
                  <input
                    type="text"
                    value={menuSearchQuery}
                    onChange={(e) => onMenuSearchChange(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder={menuSearchPlaceholder}
                    className={cn(mergedClasses.searchInput, TEXT_DIRECTION_FROM_CONTENT)}
                    aria-label={menuSearchAriaLabel}
                    aria-autocomplete="list"
                    aria-controls={menuId}
                    aria-activedescendant={activeItemId}
                    ref={menuSearchRef}
                  />
                </div>
              )}
              {/* The panel is not the menu: the search field and the loading and
                  empty messages are siblings of it, because a `menu` owns menu
                  items and nothing else. */}
              {externalLoading || isMenuSearching ? (
                <>
                  <div role="status" className={mergedClasses.loading || undefined}>{loadingContent}</div>
                  {/* Not with `shimmerCount={0}`: the wrapper's padding alone
                      left an empty band under the loading content. */}
                  {shimmerCount > 0 && (
                    <div className={mergedClasses.loading || undefined}>
                      {Array.from({ length: shimmerCount }).map((_, i) => (
                        <div key={i} className={mergedClasses.loadingItem || undefined} />
                      ))}
                    </div>
                  )}
                </>
              ) : filteredOptions.length === 0 ? (
                <div role="status" className={mergedClasses.empty || undefined}>{emptyContent}</div>
              ) : null}

              <div
                id={menuId}
                role="menu"
                aria-label={typeof label === "string" ? label : ariaLabel || "Options"}
                aria-live={showMenuSearch ? "polite" : undefined}
                aria-busy={isMenuSearching || undefined}
                // Off the rows, not into the submenu: a stacked submenu closes.
                onPointerLeave={handleStackedPointerLeave}
                onPointerEnter={cancelStackedLeave}
              >
                {externalLoading || isMenuSearching || filteredOptions.length === 0
                  ? null
                  : filteredOptions.map((option, index) => {
                      const children = childrenOf(option);
                      const hasSubmenu = children.length > 0 || option.hasChildren;
                      const submenuOpen = isSubmenuOpen(option.value);

                      return (
                        <MenuItem
                          key={option.value}
                          // Only the open one: the submenu is rendered once,
                          // below, and anchors to whichever item opened it.
                          ref={submenuOpen ? submenuAnchorRef : undefined}
                          option={option}
                          isFocused={index === focusedIndex}
                          isTabStop={index === tabStopIndex}
                          isSelected={
                            !hasSubmenu && internalValue.root === option.value
                          }
                          hasSubmenu={!!hasSubmenu}
                          isSubmenuOpen={submenuOpen}
                          dropdownId={dropdownId}
                          index={index}
                          classes={mergedClasses}
                          showSelectedIcon={showSelectedIcon}
                          selectedIcon={selectedIcon}
                          submenuId={submenuId}
                          submenuSide={chevronSide}
                          pointerNav={pointerNav}
                          hasSelection={!!hasSubmenu && getSelectedValuesForParent(option.value).length > 0}
                          onHover={handleMenuItemHover}
                          onClick={handleRowClick}
                          onPointerDown={handleRowPointerDown}
                        />
                      );
                    })}
              </div>

              {/* Outside the menu element and inside the panel's React tree:
                  the portal puts its DOM on the body, and keeping the element
                  here is what still lets a key pressed inside the submenu
                  bubble to the menu's own handler. */}
              {openSubmenuParent && (
                <Submenu
                  key={openSubmenuParent.value}
                  menuId={submenuId}
                  pointerNav={pointerNav}
                  anchor={submenuAnchorRef}
                  side={physicalSide(submenuSide, triggerNode)}
                  zIndex={dropdownZIndex}
                  portalContainer={portalContainer}
                  parent={openSubmenuParent}
                  options={
                    showSubmenuSearch
                      ? getFilteredSubmenuOptions(openSubmenuParent)
                      : childrenOf(openSubmenuParent)
                  }
                  selectedValues={getSelectedValuesForParent(openSubmenuParent.value)}
                  focusedIndex={submenuFocusedIndex}
                  loading={loadingChildren[openSubmenuParent.value] || false}
                  failed={failedChildren[openSubmenuParent.value] || false}
                  failedContent={error ? errorMessage : undefined}
                  surfaceRef={submenuSurfaceRef}
                  stack={submenuStack}
                  keepSide={fullWidth}
                  stacked={!!placedStacked}
                  classes={mergedClasses}
                  emptyContent={emptyContent}
                  loadingContent={loadingContent}
                  showSelectedIcon={showSelectedIcon}
                  selectedIcon={selectedIcon}
                  checkboxIcon={checkboxIcon}
                  onItemClick={handleSubmenuItemClick}
                  onItemHover={handleSubmenuItemHover}
                  onMouseEnter={handleStackedSubmenuEnter}
                  onMouseLeave={handleSubmenuMouseLeave}
                  onPointerLeave={handleStackedPointerLeave}
                  showSearch={showSubmenuSearch}
                  searchQuery={submenuSearchQuery}
                  onSearchChange={onSubmenuSearchChange}
                  searchPlaceholder={submenuSearchPlaceholder}
                  searchAriaLabel={submenuSearchAriaLabel}
                  searchIcon={searchIcon}
                  isSearching={isSubmenuSearching}
                  submenuSearchInputClass={mergedClasses.subSearchControl}
                  submenuSearchInputElementClass={mergedClasses.subSearchInput}
                  submenuSearchIconClass={mergedClasses.subSearchIcon}
                  customIconSlot={(classesProp?.subSearchIcon ?? classesProp?.searchIcon) && mergedClasses.subSearchIcon}
                />
              )}
            </MenuSurface>
          )}
        </div>

        {name && (
          <FormValue
            entries={[[name, JSON.stringify(internalValue)]]}
            required={required}
            disabled={disabled}
            missing={Object.values(internalValue).every((v) => (Array.isArray(v) ? v.length === 0 : !v))}
            onReset={resetValue}
            focusTarget={triggerNode}
          />
        )}

        <ErrorAlert id={errorId} className={mergedClasses.message || undefined} message={error && errorMessage} />

        <SuccessStatus id={successId} className={mergedClasses.message || undefined} message={success && !error && successMessage} />
      </div>
    );
  },
);

CascadingDropdown.displayName = "CascadingDropdown";

export default CascadingDropdown;
