import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  useId,
  forwardRef,
  memo,
  Fragment,
} from "react";
import { useLayer } from "../../utils/layers.js";
import type { PaginationProps, PaginationClasses, IconProps, SectionName } from "./utils/types.js";
import { DEFAULT_ROW_OPTIONS, DEFAULT_PAGINATION_CLASSES, UNSTYLED_PAGINATION_CLASSES } from "./utils/constants.js";
import { getVisiblePages, listEdgeMask, readListOverflow, revealInList, settleListScroll, NO_LIST_OVERFLOW, type ListOverflow, type ListScrollGeometry } from "./utils/helpers.js";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "./utils/icons.js";
import { cn, composeClasses } from "../../utils/scopedCn.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { isBrowser, isRtl, MIRROR_IN_RTL, pointerMoved, returnFocusAfterOutsidePress } from "../../utils/isBrowser.js";
import { SR_ONLY_STYLE } from "../../utils/srOnlyStyle.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { useAnchoredPosition } from "../../utils/useAnchoredPosition.js";
import { useMenuNavigation } from "../../utils/menu/useMenuNavigation.js";
import MenuSurface from "../../utils/menu/MenuSurface.js";
import { focusTriggerOnMouseDown } from "../../utils/menu/focusTriggerOnMouseDown.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { mergeRefs } from "../../utils/mergeRefs.js";
import { useIsomorphicLayoutEffect } from "../../utils/useIsomorphicLayoutEffect.js";

function renderIcon(
  icon: React.ReactNode,
  DefaultIcon: React.ComponentType<IconProps>,
  iconClassName: string | undefined,
  defaultClassName: string,
) {
  if (icon != null && icon !== false) return icon;
  return <DefaultIcon className={cn(MIRROR_IN_RTL, iconClassName || defaultClassName)} />;
}

const RowSelectorPortal = memo(function RowSelectorPortal({
  triggerRef,
  direction,
  zIndex,
  gap,
  dropdownClassName,
  optionClassName,
  listboxId,
  activeOptionId,
  activeOptionIndex,
  options,
  selectedValue,
  onSelect,
  onKeyDown,
  onBlur,
  onOptionMouseEnter,
  getOptionId,
  dropdownAriaLabel,
  portalContainer,
  keepMounted,
  isOpen,
  openedByPointerRef,
}: {
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  /** True when the current open came from a mouse or a finger on the trigger. */
  openedByPointerRef: React.RefObject<boolean>;
  /** Mounted while closed only under `keepMounted`, hidden. */
  isOpen: boolean;
  direction: "up" | "down";
  zIndex: number;
  gap: number;
  dropdownClassName?: string;
  optionClassName?: string;
  listboxId: string;
  activeOptionId?: string;
  activeOptionIndex: number;
  options: number[];
  selectedValue?: number;
  onSelect: (value: number) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onBlur: (e: React.FocusEvent) => void;
  onOptionMouseEnter: (index: number) => void;
  getOptionId: (index: number) => string;
  dropdownAriaLabel: string;
  portalContainer?: HTMLElement | null;
  keepMounted?: boolean;
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Mounted while closed only under `keepMounted`, so it measures only while
  // open; `direction` is this component's name for the preferred side.
  const coords = useAnchoredPosition(triggerRef, dropdownRef, isOpen, {
    side: direction === "up" ? "top" : "bottom",
    gap,
  });

  // On each open, not on mount: a kept-mounted menu mounts closed. Opened
  // with a pointer, the listbox takes focus without the keyboard ring: focus
  // moved from script, which Chromium and WebKit read as keyboard focus and
  // matched :focus-visible after a click. `focusVisible` is ignored where
  // unsupported, which is the old behaviour.
  useEffect(() => {
    if (!isOpen) return;
    // `preventScroll`: a menu opened partly out of view scrolled the page to
    // itself, and that scroll closed it the moment it opened.
    const options: FocusOptions & { focusVisible?: boolean } = { preventScroll: true };
    if (openedByPointerRef.current) options.focusVisible = false;
    dropdownRef.current?.focus(options);
  }, [isOpen, openedByPointerRef]);

  useEffect(() => {
    if (activeOptionIndex >= 0) {
      optionRefs.current[activeOptionIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [activeOptionIndex]);

  return (
    <MenuSurface
      ref={dropdownRef}
      trigger={triggerRef}
      isOpen={isOpen}
      side={direction === "up" ? "top" : "bottom"}
      gap={gap}
      zIndex={zIndex}
      portalContainer={portalContainer}
      keepMounted={keepMounted}
      matchTriggerWidth={false}
      id={listboxId}
      className={cn(dropdownClassName)}
      style={{ minWidth: coords?.width }}
      role="listbox"
      tabIndex={-1}
      aria-label={dropdownAriaLabel}
      aria-activedescendant={activeOptionId}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      onMouseDown={(event) => event.preventDefault()}
      data-state={isOpen ? "open" : "closed"}
      // The side `dropdownSide` asks for; `data-side` (from MenuSurface) is
      // where the menu was placed after any flip. Two literals so the docs'
      // data-attribute table can list the values.
      data-direction={direction === "down" ? "down" : "up"}
    >
      {options.map((option, index) => (
        <div
          key={option}
          ref={(el) => {
            optionRefs.current[index] = el;
          }}
          id={getOptionId(index)}
          role="option"
          aria-selected={selectedValue === option}
          data-selected={selectedValue === option || undefined}
          data-highlighted={activeOptionIndex === index || undefined}
          className={cn(optionClassName)}
          onClick={() => onSelect(option)}
          onMouseMove={() => { if (pointerMoved()) onOptionMouseEnter(index); }}
        >
          {option}
        </div>
      ))}
    </MenuSurface>
  );
});

const DEFAULT_SECTION_ORDER: SectionName[] = ["selector", "pageInfo", "nav"];

// Module scope so the hook's callbacks keep their identity across renders.
const ROW_TYPEAHEAD = { getLabel: (rows: number) => String(rows) };

/**
 * The page list once it scrolls. overflow-x: auto clips the y axis too, so a
 * focused page's ring (2 px + 2 px offset) was cut flat top and bottom and
 * pill shadows were cut along the bottom: the padding gives both room inside
 * the clip, and the matching negative margin keeps the row's layout as it was.
 */
const LIST_SCROLL_STYLE: React.CSSProperties = {
  overflowX: "auto",
  paddingBlock: 6,
  marginBlock: -6,
  paddingInline: 4,
  marginInline: -4,
};

/**
 * The row at the last step. Prev and Next sit 4 px from the list, not 8: with
 * the 6 px page padding this gives back enough for a short set (five pages,
 * or 1 … 25 … 50) to show whole at 320 px, where it had scrolled with its
 * first or last page cut at the edge.
 */
const LAST_STEP_ROW_STYLE: React.CSSProperties = { columnGap: 4 };

/** Logical geometry of `item` in the scrolling `list`; RTL scrolls from 0 to negative. */
function listGeometry(list: HTMLElement, item: Element): ListScrollGeometry {
  const rtl = isRtl(list);
  const l = list.getBoundingClientRect();
  const c = item.getBoundingClientRect();
  const at = rtl ? -list.scrollLeft : list.scrollLeft;
  const offset = rtl ? l.right - c.right : c.left - l.left;
  return {
    max: list.scrollWidth - list.clientWidth,
    width: list.clientWidth,
    itemStart: at + offset,
    itemEnd: at + offset + c.width,
    at,
  };
}

function scrollListTo(list: HTMLElement, fromStart: number) {
  list.scrollLeft = isRtl(list) ? -fromStart : fromStart;
}

/**
 * Whether focus on `element` is keyboard focus. Engines without
 * `:focus-visible` throw on the selector; they count as keyboard, which is
 * the behaviour before the check.
 */
function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
}

/** Scrolls the list's focused item, if it has one, out from under the edge fades. */
function revealFocusedItem(list: HTMLElement) {
  const active = list.ownerDocument.activeElement;
  const item = active && Array.from(list.children).find((child) => child.contains(active));
  if (!item) return;
  const geometry = listGeometry(list, item);
  const next = revealInList(geometry);
  if (Math.abs(next - geometry.at) > 0.5) scrollListTo(list, next);
}

/**
 * Component: Pagination
 *
 * Purpose: Page navigation with buttons, rows-per-page selector, and ellipsis truncation.
 *
 * AI Usage Guidelines:
 * - Use `value` + `onValueChange` + `totalPages` for basic setup
 * - Use `showRowsPerPage` for data table pagination
 * - Use `sectionOrder` to rearrange layout sections
 *
 * Reference: PAGINATION.ai.md (this directory), src/pages/demo/PaginationDemo.tsx
 */
const Pagination = forwardRef<HTMLElement, PaginationProps>(
  (
    {
      totalPages,
      siblingCount = 1,
      rowsPerPage,
      rowOptions,
      onValueChange,
      value: valueProp,
      defaultValue = 1,
      disabled,
      onRowsPerPageChange,
      showRowsPerPage = false,
      rowsPerPageSuffix = "rows",
      rowsPerPagePrefix = "Show",
      dropdownAriaLabel = "Rows per page",
      dropdownSide = "top",
      dropdownZIndex: dropdownZIndexProp,
      dropdownOffset = 4,
      dropdownIcon,
      prevIcon,
      nextIcon,
      renderEllipsis,
      renderPageInfo,
      sectionOrder = DEFAULT_SECTION_ORDER,
      reduceMotion = "auto",
      classes: classesProp,
      unstyled = false,
      portalContainer,
      keepMounted = false,
      prevAriaLabel = "Previous page",
      nextAriaLabel = "Next page",
      paginationAriaLabel: paginationAriaLabelProp,
      pageAriaLabel,
      className,
      ...rest
    },
    ref,
  ) => {
    const dropdownZIndex = useLayer(dropdownZIndexProp);

    const instanceId = useId();
    const prefersReducedMotion = useReducedMotion(reduceMotion);
    const paginationAriaLabel = paginationAriaLabelProp ?? "Pagination";

    const [currentPage, setCurrentPage] = useControllableState({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });
    const resolvedCurrentPage = currentPage ?? 1;
    const resolvedOnPageChange = setCurrentPage;

    const baseClassesRaw = unstyled ? UNSTYLED_PAGINATION_CLASSES : DEFAULT_PAGINATION_CLASSES;

    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);
    const mergedClasses = useMemo<Required<PaginationClasses>>(() => ({
      root: mergeSlot(baseClasses.root, classesProp?.root),
      row: mergeSlot(baseClasses.row, classesProp?.row),
      list: mergeSlot(baseClasses.list, classesProp?.list),
      item: mergeSlot(baseClasses.item, classesProp?.item),
      navTrigger: mergeSlot(baseClasses.navTrigger, classesProp?.navTrigger),
      ellipsis: mergeSlot(baseClasses.ellipsis, classesProp?.ellipsis),
      rowsPerPage: composeClasses(baseClasses.rowsPerPage, classesProp?.rowsPerPage),
      label: mergeSlot(baseClasses.label, classesProp?.label),
      navIcon: mergeSlot(baseClasses.navIcon, classesProp?.navIcon),
      pageInfo: mergeSlot(baseClasses.pageInfo, classesProp?.pageInfo),
    }), [classesProp, baseClasses]);

    const resolvedRowOptions = useMemo(
      () => rowOptions ?? [...DEFAULT_ROW_OPTIONS],
      [rowOptions],
    );

    const safeTotalPages = Math.max(0, Math.floor(totalPages));
    const safeCurrentPage = Math.max(1, Math.min(resolvedCurrentPage, safeTotalPages || 1));

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [activeOptionIndex, setActiveOptionIndex] = useState(-1);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const listboxId = `${instanceId}-listbox`;
    const rowsLabelledBy =
      [rowsPerPagePrefix && `${instanceId}-prefix`, rowsPerPageSuffix && `${instanceId}-suffix`].filter(Boolean).join(" ") || undefined;

    const getOptionId = useCallback(
      (index: number) => `${instanceId}-option-${index}`,
      [instanceId],
    );

    useEffect(() => {
      if (!isDropdownOpen || !isBrowser) return;

      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        if (triggerRef.current?.contains(target)) return;
        const portalEl = document.getElementById(listboxId);
        if (portalEl?.contains(target)) return;
        setIsDropdownOpen(false);
        returnFocusAfterOutsidePress(triggerRef.current, event);
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isDropdownOpen, listboxId]);

    const handleDropdownBlur = useCallback(
      (e: React.FocusEvent) => {
        if (
          !e.currentTarget.contains(e.relatedTarget as Node) &&
          !triggerRef.current?.contains(e.relatedTarget as Node)
        ) {
          setIsDropdownOpen(false);
        }
      },
      [],
    );

    /**
     * Focus goes back to the trigger through a flag rather than from here.
     *
     * Calling `.focus()` inline runs before React has removed the surface, so
     * the browser can move focus again in the same tick — which is the bug the
     * flag was added for elsewhere in the family.
     */
    const shouldRestoreFocusRef = useRef(false);
    /**
     * Set when an option was chosen with a mouse or a finger.
     *
     * Focus still goes back to the trigger, but without the keyboard ring: the
     * listbox took focus from script, so the browser's heuristic read the
     * return as keyboard focus and painted the full ring after every click.
     * `focusVisible: false` is ignored where unsupported, which is the old
     * behaviour.
     */
    const pointerSelectedRef = useRef(false);
    /** Set when the rows menu was opened with a mouse or a finger, for its focus call. */
    const openedByPointerRef = useRef(false);
    useEffect(() => {
      if (!isDropdownOpen && shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false;
        const options: FocusOptions & { focusVisible?: boolean } = { preventScroll: true };
        if (pointerSelectedRef.current) options.focusVisible = false;
        pointerSelectedRef.current = false;
        triggerRef.current?.focus(options);
      }
    }, [isDropdownOpen]);

    useEffect(() => {
      if (!isDropdownOpen || !isBrowser) return;
      // The listbox holds focus while open. Unmounting it dropped focus to
      // <body>, so the next Tab started from the top of the document; focus
      // goes back to the trigger instead, as it does after an outside press.
      // A scroll inside the listbox is its own (the highlight scrolled into
      // view, or a long row list scrolled by hand), not the page moving away.
      const handleScroll = (event: Event) => {
        const listbox = document.getElementById(listboxId);
        if (event.target instanceof Node && listbox?.contains(event.target)) return;
        if (listbox?.contains(document.activeElement)) {
          shouldRestoreFocusRef.current = true;
        }
        setIsDropdownOpen(false);
      };
      window.addEventListener("scroll", handleScroll, true);
      return () => window.removeEventListener("scroll", handleScroll, true);
    }, [isDropdownOpen, listboxId]);

    const handleRowsChange = useCallback(
      (rows: number) => {
        if (rows !== rowsPerPage) onRowsPerPageChange?.(rows);
        setIsDropdownOpen(false);
        shouldRestoreFocusRef.current = true;
      },
      [onRowsPerPageChange, rowsPerPage],
    );
    const handleRowsClick = useCallback(
      (rows: number) => {
        pointerSelectedRef.current = true;
        handleRowsChange(rows);
      },
      [handleRowsChange],
    );

    /**
     * The shared keyboard model. Opening seeds the current row count so the
     * highlight starts where the value is, which is this component's own.
     */
    const { onKeyDown: onMenuKeyDown } = useMenuNavigation<number>({
      items: resolvedRowOptions,
      isOpen: isDropdownOpen,
      activeIndex: activeOptionIndex,
      onActiveIndexChange: setActiveOptionIndex,
      onSelect: handleRowsChange,
      // Opens on the row count already in use, not on the first option.
      seedOnOpen: "none",
      // Type a count to jump to it: "5" from 100 lands on 5, "1" on 10.
      typeahead: ROW_TYPEAHEAD,
      onOpen: () => {
        openedByPointerRef.current = false;
        setIsDropdownOpen(true);
        const selectedIndex = resolvedRowOptions.indexOf(rowsPerPage ?? -1);
        setActiveOptionIndex(selectedIndex >= 0 ? selectedIndex : 0);
      },
      onClose: (reason) => {
        setIsDropdownOpen(false);
        // Escape returns the user to the control they opened. Tab is handled
        // below, before this runs.
        if (reason === "escape") shouldRestoreFocusRef.current = true;
      },
    });

    /**
     * Tab from the open listbox continues from the trigger.
     *
     * The listbox is portaled to the end of `<body>` and holds focus, so the
     * browser's own Tab moved on from the end of the document: Tab landed on
     * the page's first link and Shift+Tab on its last element, scrolling the
     * page away. Focus moves to the trigger inside the keydown, before the
     * default action, so Tab continues to whatever follows the trigger; the
     * listbox sits after its trigger in that order, so Shift+Tab stops on the
     * trigger itself.
     */
    const handleDropdownKeyDown = useCallback(
      (event: React.KeyboardEvent) => {
        if (event.key === "Tab" && isDropdownOpen && triggerRef.current) {
          triggerRef.current.focus({ preventScroll: true });
          if (event.shiftKey) event.preventDefault();
        }
        onMenuKeyDown(event);
      },
      [isDropdownOpen, onMenuKeyDown],
    );

    const navRef = useRef<HTMLElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const mergedNavRef = useMemo(() => mergeRefs(navRef, ref), [ref]);
    const [fit, setFit] = useState<number | null>(null);
    // The fit the last commit rendered, for the ResizeObserver below, whose
    // callback outlives the render it was created in. Written in the layout
    // effect rather than during render: a render React discards would
    // otherwise leave it holding a fit that was never on screen.
    const fitRef = useRef(fit);
    const step = fit ?? 0;
    const shownSiblings = Math.max(fit ?? siblingCount, 0);
    /**
     * Which ends of the scrolling list hide pages, for the edge fade.
     *
     * At the last step the list scrolls, and a page cut at its edge with no
     * cue read as a broken button: "50" showed as "5(", and a five-page set
     * at 320 px showed page 5 as a sliver beside Next.
     */
    const [listOverflow, setListOverflow] = useState<ListOverflow>(NO_LIST_OVERFLOW);
    const [listRtl, setListRtl] = useState(false);
    const measureListOverflow = useCallback(() => {
      const list = listRef.current;
      if (!list) return;
      const rtl = isRtl(list);
      const next = fitRef.current === -3 ? readListOverflow(list, rtl) : NO_LIST_OVERFLOW;
      setListRtl(rtl);
      setListOverflow((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
    }, []);
    const centredRef = useRef<{ page: Element | null; width: number }>({ page: null, width: 0 });
    const stepDown = useCallback(() => {
      const list = listRef.current;
      const rendered = fitRef.current;
      if (!list) return;
      if (list.scrollWidth > list.clientWidth && rendered !== -3) setFit(Math.max((rendered ?? siblingCount) - 1, -3));
      const current = rendered === -3 && list.querySelector("[aria-current]");
      // Only when the current page or the list's width changed: this runs
      // after every render, and a scroll re-renders for the edge fade, so
      // centring each time snapped the list back under the user's finger.
      if (rendered !== -3) centredRef.current = { page: null, width: 0 };
      const centred = centredRef.current;
      if (current && (centred.page !== current || centred.width !== list.clientWidth)) {
        centredRef.current = { page: current, width: list.clientWidth };
        // Centre the current page, settling on an end where that keeps it
        // whole and clear of the fades (see settleListScroll).
        const geometry = listGeometry(list, current);
        const middle = (geometry.itemStart + geometry.itemEnd - geometry.width) / 2;
        scrollListTo(list, settleListScroll({ ...geometry, at: middle }));
        // A refit (a font load, a resize) recentres on the current page, so a
        // page the keyboard is on would otherwise be scrolled out from under it.
        revealFocusedItem(list);
      }
      measureListOverflow();
    }, [siblingCount, measureListOverflow]);
    /**
     * Keeps a page focused in the scrolling list out from under the edge
     * fade: Tab to a page beside the fade left its ring and half of it faded.
     *
     * Keyboard focus only. Chromium focuses a button on mousedown (and on a
     * tap), so scrolling there moved the button out from under the pointer
     * mid-press and the click landed on the list: nothing happened. A click
     * or tap selects the page or opens the jump input anyway, and a new
     * current page is centred after it.
     */
    const handleListFocus = useCallback((event: React.FocusEvent<HTMLDivElement>) => {
      if (fitRef.current === -3 && isFocusVisible(event.target)) revealFocusedItem(event.currentTarget);
    }, []);
    useIsomorphicLayoutEffect(() => {
      fitRef.current = fit;
      stepDown();
    });
    useEffect(() => {
      const nav = navRef.current;
      const host = nav?.parentElement;
      if (!nav || !host || typeof ResizeObserver === "undefined") return;
      let width = host.clientWidth;
      const observer = new ResizeObserver(() => {
        if (host.clientWidth > width) setFit(null);
        else stepDown();
        width = host.clientWidth;
      });
      observer.observe(nav);
      observer.observe(host);
      return () => observer.disconnect();
    }, [stepDown]);
    useEffect(() => {
      const fonts = isBrowser ? document.fonts : undefined;
      if (!fonts?.addEventListener) return;
      const refit = () => setFit(null);
      fonts.addEventListener("loadingdone", refit);
      return () => fonts.removeEventListener("loadingdone", refit);
    }, []);

    const visiblePages = useMemo(
      () => getVisiblePages(safeTotalPages, safeCurrentPage, shownSiblings),
      [safeTotalPages, safeCurrentPage, shownSiblings],
    );

    const disablingArrowRef = useRef<HTMLElement | null>(null);

    const handlePrevPage = useCallback((event: React.MouseEvent<HTMLElement>) => {
      if (safeCurrentPage > 1) {
        if (safeCurrentPage === 2) disablingArrowRef.current = event.currentTarget;
        resolvedOnPageChange?.(safeCurrentPage - 1);
      }
    }, [safeCurrentPage, resolvedOnPageChange]);

    const handleNextPage = useCallback((event: React.MouseEvent<HTMLElement>) => {
      if (safeCurrentPage < safeTotalPages) {
        if (safeCurrentPage === safeTotalPages - 1) disablingArrowRef.current = event.currentTarget;
        resolvedOnPageChange?.(safeCurrentPage + 1);
      }
    }, [safeCurrentPage, safeTotalPages, resolvedOnPageChange]);

    useEffect(() => {
      const arrow = disablingArrowRef.current;
      disablingArrowRef.current = null;
      const active = document.activeElement;
      if (!arrow || (active && active !== document.body && active !== arrow)) return;
      const row = arrow.closest("nav");
      const next: HTMLElement | null | undefined =
        row?.querySelector('[aria-current="page"]') ?? row?.querySelector("button:not(:disabled)");
      next?.focus();
    }, [safeCurrentPage]);

    const edgeFade = step < -2 && !unstyled ? listEdgeMask(listOverflow, listRtl) : undefined;

    const dropdownIconClass = cn(mergedClasses.rowsPerPage.icon, isDropdownOpen && "rotate-180") || undefined;

    const isFirstPage = safeCurrentPage <= 1;
    const isLastPage = safeCurrentPage >= safeTotalPages;
    const activeOptionId =
      isDropdownOpen && activeOptionIndex >= 0
        ? getOptionId(activeOptionIndex)
        : undefined;

    const selectorSection =
      showRowsPerPage && rowsPerPage !== undefined ? (
        <div className={mergedClasses.rowsPerPage.root}>
          <span id={`${instanceId}-prefix`} className={mergedClasses.label}>{rowsPerPagePrefix}</span>
          <div className={cn(mergedClasses.rowsPerPage.positioner)}>
            <button
              ref={triggerRef}
              type="button"
              disabled={disabled}
              onMouseDown={focusTriggerOnMouseDown}
              onClick={(event) => {
                const opening = !isDropdownOpen;
                // A click the keyboard made (Enter or Space on the button)
                // has no pointer press behind it: detail is 0.
                openedByPointerRef.current = opening && event.detail > 0;
                setIsDropdownOpen(opening);
                if (opening) {
                  const selectedIndex = resolvedRowOptions.indexOf(rowsPerPage ?? -1);
                  setActiveOptionIndex(selectedIndex >= 0 ? selectedIndex : 0);
                }
              }}
              onKeyDown={!isDropdownOpen ? handleDropdownKeyDown : undefined}
              className={cn(mergedClasses.rowsPerPage.trigger)}
              role="combobox"
              aria-labelledby={rowsLabelledBy}
              aria-label={rowsLabelledBy ? undefined : "Rows per page"}
              aria-expanded={isDropdownOpen}
              aria-haspopup="listbox"
              aria-controls={isDropdownOpen ? listboxId : undefined}
            >
              <span>{rowsPerPage}</span>
              {dropdownIcon != null && dropdownIcon !== false ? (
                <span className={dropdownIconClass}>{dropdownIcon}</span>
              ) : (
                <ChevronDownIcon className={dropdownIconClass} />
              )}
            </button>

            {/* Closed, it stays mounted (hidden) only under keepMounted, which did nothing before run I. */}
            {(isDropdownOpen || keepMounted) && (
              <RowSelectorPortal
                isOpen={isDropdownOpen}
                triggerRef={triggerRef}
                direction={dropdownSide === "top" ? "up" : "down"}
                zIndex={dropdownZIndex}
                gap={dropdownOffset}
                dropdownClassName={mergedClasses.rowsPerPage.content}
                optionClassName={mergedClasses.rowsPerPage.item}
                listboxId={listboxId}
                activeOptionId={activeOptionId}
                activeOptionIndex={activeOptionIndex}
                options={resolvedRowOptions}
                selectedValue={rowsPerPage}
                onSelect={handleRowsClick}
                onKeyDown={handleDropdownKeyDown}
                onBlur={handleDropdownBlur}
                onOptionMouseEnter={setActiveOptionIndex}
                getOptionId={getOptionId}
                dropdownAriaLabel={dropdownAriaLabel}
                portalContainer={portalContainer}
                keepMounted={keepMounted}
                openedByPointerRef={openedByPointerRef}
              />
            )}
          </div>
          <span id={`${instanceId}-suffix`} className={mergedClasses.label}>{rowsPerPageSuffix}</span>
        </div>
      ) : null;

    const pageInfoSection = renderPageInfo ? (
      <div className={mergedClasses.pageInfo}>
        {renderPageInfo({
          value: safeCurrentPage,
          totalPages: safeTotalPages,
          rowsPerPage,
        })}
      </div>
    ) : null;

    const navSection = (
      <div className={cn(mergedClasses.row)} style={step < -2 ? LAST_STEP_ROW_STYLE : undefined}>
        <button
          type="button"
          onClick={handlePrevPage}
          disabled={disabled || isFirstPage}
          className={cn(mergedClasses.navTrigger)}
          aria-label={prevAriaLabel}
          data-disabled={disabled || isFirstPage || undefined}
        >
          {renderIcon(prevIcon, ChevronLeftIcon, mergedClasses.navIcon, "w-5 h-5")}
        </button>

        <div
          ref={listRef}
          className={cn(mergedClasses.list)}
          style={step < 0 ? { columnGap: 4, ...(step < -2 ? LIST_SCROLL_STYLE : null), ...(edgeFade ? { maskImage: edgeFade, WebkitMaskImage: edgeFade } : null) } : undefined}
          onScroll={step < -2 ? measureListOverflow : undefined}
          onFocus={step < -2 ? handleListFocus : undefined}
        >
          {visiblePages.map((item, index) => {
            if (item !== "ellipsis") {
              return (
                <button
                  key={item}
                  type="button"
                  disabled={disabled}
                  onClick={() => resolvedOnPageChange?.(item)}
                  className={mergedClasses.item}
                  aria-label={pageAriaLabel ? pageAriaLabel(item) : `Page ${item}`}
                  aria-current={safeCurrentPage === item ? "page" : undefined}
                  data-state={safeCurrentPage === item ? "active" : undefined}
                  data-active={safeCurrentPage === item || undefined}
                  style={step < -1 ? { paddingInline: step < -2 ? 6 : 8, minWidth: 24, flexShrink: 0 } : undefined}
                >
                  {item}
                </button>
              );
            }
            // Keyed by side, not by index: a refit (resize, font load) renders
            // the full siblingCount before stepping down again, which moves the
            // end ellipsis along the row and back. An index key remounted the
            // consumer's renderEllipsis subtree each time, closing a jump input
            // mid-edit and dropping focus to <body>.
            const position = index < visiblePages.length / 2 ? "start" : "end";
            return renderEllipsis ? (
              <Fragment key={`ellipsis-${position}`}>
                {renderEllipsis({ position, onValueChange: resolvedOnPageChange! })}
              </Fragment>
            ) : (
              <span
                key={`ellipsis-${position}`}
                className={mergedClasses.ellipsis}
                style={step < 0 ? { paddingInline: 4 } : undefined}
                aria-hidden="true"
              >
                &hellip;
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNextPage}
          disabled={disabled || isLastPage}
          className={cn(mergedClasses.navTrigger)}
          aria-label={nextAriaLabel}
          data-disabled={disabled || isLastPage || undefined}
        >
          {renderIcon(nextIcon, ChevronRightIcon, mergedClasses.navIcon, "w-5 h-5")}
        </button>
      </div>
    );

    const sections: Record<SectionName, React.ReactNode> = {
      selector: selectorSection,
      pageInfo: pageInfoSection,
      nav: navSection,
    };

    return (
      <nav
        ref={mergedNavRef}
        aria-label={paginationAriaLabel}
        data-disabled={disabled || undefined}
        data-reduce-motion={prefersReducedMotion || undefined}
        className={cn(mergedClasses.root, className)}
        {...rest}
      >
        {sectionOrder.map((section) => (
          <Fragment key={section}>{sections[section]}</Fragment>
        ))}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          style={SR_ONLY_STYLE}
        >
          {`Page ${safeCurrentPage} of ${safeTotalPages}`}
        </div>
      </nav>
    );
  },
);

Pagination.displayName = "Pagination";

export default Pagination;
