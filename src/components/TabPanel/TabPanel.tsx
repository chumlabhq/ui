import {
  useId,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  useState,
  forwardRef,
} from "react";
import type { FocusEvent, KeyboardEvent, PointerEvent, ReactNode } from "react";
import type { Tab, TabPanelProps, ResolvedClasses, TabRenderProps } from "./utils/types.js";
import { TabPanelContext } from "./utils/context.js";
import { DEFAULT_TABPANEL_CLASSES, UNSTYLED_TABPANEL_CLASSES } from "./utils/constants.js";
import { useControllableState } from "../../utils/useControllableState.js";
import { useReducedMotion } from "../../utils/useReducedMotion.js";
import TabButton from "./components/TabButton.js";
import { Tooltip } from "../Tooltip/index.js";

import { motionSafeClasses } from "../../utils/classLayers.js";
import { mergeSlot } from "../../utils/mergeSlot.js";
import { isRtl } from "../../utils/isBrowser.js";
/**
 * How long after a touch lifts an open request still counts as the tap's
 * emulated hover. Tooltip opens 200ms after mouseenter by default.
 */
const TAP_HOVER_WINDOW_MS = 1000;

/**
 * Scrolls a horizontal tab row, and only the row, so `tab` sits inside it
 * clear of the row's `scroll-padding` — the default list sets it to the width
 * of its edge fade. A browser's own focus scroll only acts on a tab that is
 * clipped, so a focused or selected tab could sit fully inside the fade, half
 * transparent; and WebKit did not scroll at all when arrowing focus onto a
 * clipped tab, so the last tab of a phone-width row stayed out of view while
 * focused and selected. Deltas are physical, which is also right for RTL rows.
 */
function revealTab(list: HTMLElement, tab: Element) {
  const listRect = list.getBoundingClientRect();
  const tabRect = tab.getBoundingClientRect();
  const style = getComputedStyle(list);
  const padLeft = parseFloat(style.scrollPaddingLeft) || 0;
  const padRight = parseFloat(style.scrollPaddingRight) || 0;
  const overLeft = listRect.left + padLeft - tabRect.left;
  const overRight = tabRect.right - (listRect.right - padRight);
  if (overLeft > 0) list.scrollLeft -= overLeft;
  else if (overRight > 0) list.scrollLeft += Math.min(overRight, -overLeft);
}

/**
 * Component: TabPanel
 *
 * Purpose: Accessible tabbed interface with icons, badges, closable tabs, vertical orientation,
 * lazy loading, and roving tabindex keyboard navigation.
 *
 * Reference: TABPANEL.ai.md (this directory), src/pages/demo/TabPanelDemo.tsx
 */
const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(
  (
    {
      tabs,
      id,
      value: valueProp,
      defaultValue,
      onValueChange,
      children,
      orientation = "horizontal",
      activationMode = "automatic",
      loop = true,
      iconPosition = "start",
      showZeroCount = false,
      alwaysShowLabels = true,
      showTooltips = true,
      tooltipSide = "bottom",
      tooltipOffset = 4,
      disabled = false,
      reduceMotion = "auto",
      unstyled = false,
      renderTab: renderTabProp,
      "aria-label": ariaLabel = "Tabs",
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      classes: classesProp,
      className,
      style,
      keepMounted = false,
    },
    ref,
  ) => {
    const prefersReducedMotion = useReducedMotion(reduceMotion);

    const [activeValue, setActiveValue] = useControllableState<string>({
      value: valueProp,
      defaultValue: defaultValue ?? tabs[0]?.id ?? "",
      onChange: onValueChange,
      component: "TabPanel",
    });

    const activeTabExists = tabs.some((t) => t.id === activeValue);
    const resolvedValue = activeTabExists ? activeValue : (tabs[0]?.id ?? "");

    useEffect(() => {
      if (valueProp !== undefined) return;
      if (!activeTabExists && tabs.length > 0) {
        setActiveValue(tabs[0].id);
      }
    }, [tabs, activeTabExists, valueProp, setActiveValue]);

    const generatedId = useId();
    const tabListId = id ?? generatedId;

    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const isKeyboardNavigating = useRef(false);

    const [manualFocusId, setManualFocusId] = useState<string | null>(null);
    const [activatedTabs, setActivatedTabs] = useState<Set<string>>(
      () => new Set([resolvedValue]),
    );

    const [prevResolvedValue, setPrevResolvedValue] = useState(resolvedValue);
    if (prevResolvedValue !== resolvedValue) {
      setPrevResolvedValue(resolvedValue);
      setManualFocusId(null);
      setActivatedTabs((prev) => {
        if (prev.has(resolvedValue)) return prev;
        const next = new Set(prev);
        next.add(resolvedValue);
        return next;
      });
    }

    /**
     * The tab stop for the whole tablist, per the roving tabindex.
     *
     * It falls back to the first enabled tab when the selected one is disabled:
     * a disabled tab cannot take focus, so pointing the only tab stop at it
     * left the entire tablist unreachable from the keyboard. `defaultValue`
     * naming a disabled tab is enough to produce that, which the
     * `second-active` fixture does.
     */
    const preferredTabbableId =
      activationMode === "manual" && manualFocusId ? manualFocusId : resolvedValue;
    const preferredTab = tabs.find((t) => t.id === preferredTabbableId);
    const tabbableTabId =
      preferredTab && !preferredTab.disabled
        ? preferredTabbableId
        : (tabs.find((t) => !t.disabled)?.id ?? preferredTabbableId);

    useEffect(() => {
      tabRefs.current = tabRefs.current.slice(0, tabs.length);
    }, [tabs.length]);

    const setTabRef = useCallback(
      (index: number, el: HTMLButtonElement | null) => {
        tabRefs.current[index] = el;
      },
      [],
    );

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const isHorizontal = orientation === "horizontal";
        const isRTL = isRtl(e.currentTarget);

        let forwardKey: string;
        let backwardKey: string;

        if (isHorizontal) {
          forwardKey = isRTL ? "ArrowLeft" : "ArrowRight";
          backwardKey = isRTL ? "ArrowRight" : "ArrowLeft";
        } else {
          forwardKey = "ArrowDown";
          backwardKey = "ArrowUp";
        }

        const enabledTabs = tabs.filter(
          (tab) => !tab.disabled && !disabled,
        );
        const currentEnabledIndex = enabledTabs.findIndex(
          (tab) => tab.id === tabs[index]?.id,
        );

        if (currentEnabledIndex < 0) return;

        let nextTab: Tab | undefined;

        switch (e.key) {
          case forwardKey:
            e.preventDefault();
            if (loop) {
              nextTab =
                enabledTabs[(currentEnabledIndex + 1) % enabledTabs.length];
            } else {
              const nextIdx = Math.min(
                currentEnabledIndex + 1,
                enabledTabs.length - 1,
              );
              if (nextIdx === currentEnabledIndex) return;
              nextTab = enabledTabs[nextIdx];
            }
            break;
          case backwardKey:
            e.preventDefault();
            if (loop) {
              nextTab =
                enabledTabs[
                  (currentEnabledIndex - 1 + enabledTabs.length) %
                    enabledTabs.length
                ];
            } else {
              const prevIdx = Math.max(currentEnabledIndex - 1, 0);
              if (prevIdx === currentEnabledIndex) return;
              nextTab = enabledTabs[prevIdx];
            }
            break;
          case "Home":
            e.preventDefault();
            nextTab = enabledTabs[0];
            break;
          case "End":
            e.preventDefault();
            nextTab = enabledTabs[enabledTabs.length - 1];
            break;
          case "Enter":
          case " ":
            if (activationMode === "manual") {
              e.preventDefault();
              const currentTab = tabs[index];
              if (currentTab && !currentTab.disabled && !disabled) {
                setActiveValue(currentTab.id);
                setManualFocusId(null);
              }
            }
            return;
          default:
            return;
        }

        if (nextTab) {
          isKeyboardNavigating.current = true;
          const nextIndex = tabs.findIndex((t) => t.id === nextTab!.id);
          if (nextIndex >= 0) {
            tabRefs.current[nextIndex]?.focus();
          }
          if (activationMode === "automatic") {
            setActiveValue(nextTab.id);
          } else {
            setManualFocusId(nextTab.id);
          }
        }
      },
      [tabs, disabled, orientation, loop, activationMode, setActiveValue],
    );

    /**
     * Manual mode: once focus leaves the tablist, the tab stop goes back to
     * the selected tab. Arrowing moves the stop to the focused tab so Tab
     * leaves from there, but without this Shift+Tab back in landed on that
     * unselected tab rather than the one whose panel is showing — the APG
     * tabs pattern returns focus to the active tab.
     */
    const handleListBlur = useCallback(
      (e: FocusEvent<HTMLDivElement>) => {
        if (activationMode !== "manual") return;
        const to = e.relatedTarget as Node | null;
        if (to && e.currentTarget.contains(to)) return;
        setManualFocusId(null);
      },
      [activationMode],
    );

    /**
     * Which ends of a horizontal tab row have tabs scrolled out of view, as
     * `data-overflow` on the list ("start" | "end" | "both"). The default
     * list fades that edge. A row that scrolled gave no sign of it — no
     * scrollbar under macOS/iOS overlay bars — so a label cut at the edge
     * ("Communication prefe") read as broken rather than scrollable.
     */
    const listRef = useRef<HTMLDivElement>(null);
    const [listOverflow, setListOverflow] = useState<"start" | "end" | "both" | undefined>(
      undefined,
    );
    useEffect(() => {
      const el = listRef.current;
      if (!el || orientation !== "horizontal") return;
      const update = () => {
        const max = el.scrollWidth - el.clientWidth;
        const scrolls = /auto|scroll/.test(getComputedStyle(el).overflowX);
        if (!scrolls || max <= 1) {
          setListOverflow(undefined);
          return;
        }
        // RTL rows report a negative scrollLeft, counting from the right.
        const pos = Math.abs(el.scrollLeft);
        const before = pos > 1;
        const after = pos < max - 1;
        setListOverflow(before && after ? "both" : before ? "start" : after ? "end" : undefined);
      };
      update();
      el.addEventListener("scroll", update, { passive: true });
      const observer =
        typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
      observer?.observe(el);
      return () => {
        el.removeEventListener("scroll", update);
        observer?.disconnect();
      };
    }, [orientation, tabs, alwaysShowLabels, resolvedValue]);
    // Emitted as `x ? x : undefined` so the generated data-attribute table
    // reads "present when overflowingEdge" — only while a horizontal row
    // scrolls — rather than "when orientation === horizontal", which every row
    // matched. Not `x || undefined`: attribute-variants reads that shape as a
    // boolean flag ("true"), and this one carries "start" | "end" | "both".
    const overflowingEdge = orientation === "horizontal" ? listOverflow : undefined;

    /**
     * Keeps the focused tab, and the selected one, clear of the overflow fade.
     * Focus covers arrowing, Tab and clicks; the selection effect covers a tap
     * in Safari (which does not focus buttons), a controlled `value` change
     * and a `defaultValue` that starts out scrolled off the row.
     */
    const handleListFocus = useCallback(
      (e: FocusEvent<HTMLDivElement>) => {
        const list = e.currentTarget;
        if (orientation !== "horizontal" || list.scrollWidth <= list.clientWidth) return;
        const tab = (e.target as Element).closest?.('[role="tab"]');
        if (tab && list.contains(tab)) revealTab(list, tab);
      },
      [orientation],
    );
    useEffect(() => {
      const list = listRef.current;
      if (!list || orientation !== "horizontal" || list.scrollWidth <= list.clientWidth) return;
      const tab = list.querySelector('[role="tab"][aria-selected="true"]');
      if (tab) revealTab(list, tab);
    }, [orientation, resolvedValue]);

    /**
     * The tab whose tooltip is open. TabPanel holds it so a tap can be kept
     * from opening one: a touch browser follows the tap with an emulated
     * mouseenter, the Tooltip opens on it, and no mouseleave ever comes — the
     * tip sat over the panel (and stayed through scrolling) until the reader
     * tapped somewhere else. An open request that arrives after a touch has
     * lifted, inside TAP_HOVER_WINDOW_MS, is that emulated hover and is
     * ignored. A long press still opens the tip, because the Tooltip asks
     * while the finger is down; hover and keyboard focus are untouched.
     */
    const [openTooltipId, setOpenTooltipId] = useState<string | null>(null);
    const touchDownRef = useRef(false);
    const touchEndedAtRef = useRef(-Infinity);
    const handleListPointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
      touchDownRef.current = e.pointerType === "touch";
    }, []);
    const handleListPointerUp = useCallback((e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "touch") return;
      touchDownRef.current = false;
      touchEndedAtRef.current = performance.now();
    }, []);
    const handleTooltipOpenChange = useCallback((tabId: string, open: boolean) => {
      if (!open) {
        setOpenTooltipId((current) => (current === tabId ? null : current));
        return;
      }
      if (
        !touchDownRef.current &&
        performance.now() - touchEndedAtRef.current < TAP_HOVER_WINDOW_MS
      ) {
        return;
      }
      setOpenTooltipId(tabId);
    }, []);

    const handleSelect = useCallback(
      (tabId: string) => {
        setActiveValue(tabId);
        if (activationMode === "manual") {
          setManualFocusId(null);
        }
      },
      [setActiveValue, activationMode],
    );

    const baseClassesRaw = unstyled ? UNSTYLED_TABPANEL_CLASSES : DEFAULT_TABPANEL_CLASSES;

    const baseClasses = motionSafeClasses(baseClassesRaw, prefersReducedMotion);
    const resolvedClasses: ResolvedClasses = useMemo(
      () => ({
        root: mergeSlot(baseClasses.root, classesProp?.root),
        list: mergeSlot(baseClasses.list, classesProp?.list),
        item: mergeSlot(baseClasses.item, classesProp?.item),
        itemText: mergeSlot(baseClasses.itemText, classesProp?.itemText),
        itemIcon: mergeSlot(baseClasses.itemIcon, classesProp?.itemIcon),
        count: mergeSlot(baseClasses.count, classesProp?.count),
        indicator: mergeSlot(baseClasses.indicator, classesProp?.indicator),
        content: mergeSlot(baseClasses.content, classesProp?.content),
      }),
      [classesProp, baseClasses],
    );

    const contextValue = useMemo(
      () => ({
        tabListId,
        iconPosition,
        showZeroCount,
        alwaysShowLabels,
        disabled,
        orientation,
        activationMode,
        classNames: resolvedClasses,
        onSelect: handleSelect,
        onKeyDown: handleKeyDown,
      }),
      [
        tabListId,
        iconPosition,
        showZeroCount,
        alwaysShowLabels,
        disabled,
        orientation,
        activationMode,
        resolvedClasses,
        handleSelect,
        handleKeyDown,
      ],
    );

    return (
      <TabPanelContext.Provider value={contextValue}>
        <div
          ref={ref}
          id={id}
          className={[resolvedClasses.root, className].filter(Boolean).join(" ") || undefined}
          style={style}
          data-disabled={disabled || undefined}
          data-orientation={orientation}
          data-reduce-motion={prefersReducedMotion || undefined}
        >
          <div
            role="tablist"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-orientation={orientation}
            className={resolvedClasses.list || undefined}
            data-overflow={overflowingEdge ? overflowingEdge : undefined}
            onFocus={handleListFocus}
            onBlur={handleListBlur}
            onPointerDown={handleListPointerDown}
            onPointerUp={handleListPointerUp}
            onPointerCancel={handleListPointerUp}
            ref={listRef}
          >
            {tabs.map((tab, index) => {
              const isActive = resolvedValue === tab.id;
              const isTabbable = tabbableTabId === tab.id;
              const hasTooltip = showTooltips && !!tab.tooltip;
              const isDisabled = disabled || !!tab.disabled;

              const defaultTabButton = (
                <TabButton
                  key={hasTooltip && !renderTabProp ? undefined : tab.id}
                  tab={tab}
                  index={index}
                  isActive={isActive}
                  isTabbable={isTabbable}
                  setTabRef={setTabRef}
                />
              );

              const renderProps: TabRenderProps = {
                tab,
                index,
                isActive,
                isDisabled,
              };

              const tabElement = renderTabProp
                ? renderTabProp(renderProps, defaultTabButton)
                : defaultTabButton;

              // Never `disabled={isActive}`. A disabled Tooltip renders its
              // child bare and an enabled one wraps it, so toggling it on
              // selection changed the tree's shape: React unmounted the
              // focused button, focus fell to <body>, and arrow keys stopped
              // working. The closed-while-disabled tip also kept its open
              // state and came back stuck open once the tab went inactive.
              if (hasTooltip) {
                return (
                  <Tooltip
                    key={tab.id}
                    content={tab.tooltip}
                    side={tooltipSide}
                    sideOffset={tooltipOffset}
                    open={openTooltipId === tab.id}
                    onOpenChange={(open) => handleTooltipOpenChange(tab.id, open)}
                  >
                    {tabElement}
                  </Tooltip>
                );
              }

              return tabElement;
            })}
          </div>

          {tabs.map((tab) => {
            const isActive = resolvedValue === tab.id;
            const hasBeenActivated = activatedTabs.has(tab.id);

            const shouldRenderContent =
              keepMounted === true ||
              isActive ||
              (keepMounted === "visited" && hasBeenActivated);

            return (
              <div
                key={tab.id}
                role="tabpanel"
                id={`${tabListId}-panel-${tab.id}`}
                aria-labelledby={`${tabListId}-tab-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                className={resolvedClasses.content || undefined}
                data-state={isActive ? "active" : "inactive"}
                data-orientation={orientation}
                hidden={!isActive || undefined}
              >
                {shouldRenderContent &&
                  (typeof children === "function"
                    ? (children as (tab: Tab) => ReactNode)(tab)
                    : children)}
              </div>
            );
          })}
        </div>
      </TabPanelContext.Provider>
    );
  },
);

TabPanel.displayName = "TabPanel";

export default TabPanel;
