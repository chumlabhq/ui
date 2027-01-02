import { useCallback, useMemo, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "../../../utils/useIsomorphicLayoutEffect.js";
import { useControlledSwitchWarning } from "../../../utils/useControlledSwitchWarning.js";
import { createExpandedStore } from "../utils/context.js";
import type { AccordionSelectionMode } from "../utils/types.js";

export interface UseAccordionStateManagerOptions {
  selectionMode: AccordionSelectionMode;
  collapsible: boolean;
  maxExpanded: number | undefined;
  controlledValue: string | string[] | null | undefined;
  defaultValue: string | string[] | undefined;
  onValueChange: ((value: string | null) => void) | ((value: string[]) => void) | undefined;
  announceExpanded: boolean;
  announce: (message: string) => void;
  defaultExpandAll: boolean;
  getOrderedItems: () => string[];
  itemCount: number;
  preventClose: ((value: string) => boolean | Promise<boolean>) | undefined;
  preventCloseTimeout: number;
  readFromStorage: () => string[] | null;
}

export interface UseAccordionStateManagerReturn {
  expandedValues: Set<string>;
  expandedStore: ReturnType<typeof createExpandedStore>;
  toggleItem: (value: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  expand: (value: string) => void;
  collapse: (value: string) => void;
  isExpanded: (value: string) => boolean;
  pendingItem: string | null;
  /** False until the stored value has been applied; see the effect that sets it. */
  storageRead: boolean;
  internalValue: Set<string>;
}

export function useAccordionStateManager(
  options: UseAccordionStateManagerOptions,
): UseAccordionStateManagerReturn {
  const {
    selectionMode,
    collapsible,
    maxExpanded,
    controlledValue,
    defaultValue,
    onValueChange,
    announceExpanded,
    announce,
    defaultExpandAll,
    getOrderedItems,
    itemCount,
    preventClose,
    preventCloseTimeout,
    readFromStorage,
  } = options;

  const isControlled = controlledValue !== undefined;
  useControlledSwitchWarning(isControlled, "Accordion");

  const onValueChangeRef = useRef(onValueChange);
  const announceRef = useRef(announce);
  useIsomorphicLayoutEffect(() => {
    onValueChangeRef.current = onValueChange;
    announceRef.current = announce;
  }, [onValueChange, announce]);

  const [internalValue, setInternalValue] = useState<Set<string>>(() => {
    if (defaultValue !== undefined) {
      if (Array.isArray(defaultValue)) return new Set(defaultValue);
      return new Set([defaultValue]);
    }

    return new Set();
  });

  /**
   * The stored value is applied after mount, never in the initializer above.
   *
   * A server has no storage, so a value read during the first client render is
   * markup the server never sent — the same class of hydration mismatch as a
   * portal decided by `isBrowser`, and reproduced in the consumer matrix with a
   * seeded key. A layout effect, so the correction lands before paint.
   */
  const [storageRead, setStorageRead] = useState(false);
  useIsomorphicLayoutEffect(() => {
    if (storageRead) return;
    setStorageRead(true);
    if (isControlled) return;
    const stored = readFromStorage();
    if (stored) setInternalValue(new Set(stored));
  }, [storageRead, isControlled, readFromStorage]);

  const [pendingItem, setPendingItem] = useState<string | null>(null);

  const expandedValues = useMemo(() => {
    if (isControlled) {
      if (Array.isArray(controlledValue)) return new Set(controlledValue);
      // `null` means nothing is expanded. It used to build `new Set([null])`,
      // which happened to behave because no item's value is null — but the
      // intent is an empty set, and saying so keeps `null` from leaking into
      // anything that iterates this.
      if (controlledValue == null) return new Set<string>();
      return new Set([controlledValue]);
    }
    return internalValue;
  }, [isControlled, controlledValue, internalValue]);

  const expandedValuesRef = useRef(expandedValues);
  useIsomorphicLayoutEffect(() => {
    expandedValuesRef.current = expandedValues;
  }, [expandedValues]);

  const [expandedStore] = useState(() => createExpandedStore(expandedValues));
  useIsomorphicLayoutEffect(() => {
    expandedStore.setValues(expandedValues);
  }, [expandedValues, expandedStore]);

  const defaultExpandAllApplied = useRef(false);
  // Triggers register in a passive effect, after this layout effect's first
  // run, so the first run finds no items. `itemCount` re-runs it once they
  // have registered; without it `defaultExpandAll` never expanded anything.
  useIsomorphicLayoutEffect(() => {
    if (
      defaultExpandAll &&
      selectionMode === "multiple" &&
      !isControlled &&
      !defaultExpandAllApplied.current
    ) {
      const items = getOrderedItems();
      if (items.length > 0) {
        defaultExpandAllApplied.current = true;
        setInternalValue(new Set(items));
      }
    }
  }, [defaultExpandAll, selectionMode, isControlled, getOrderedItems, itemCount]);

  const fireCallbacks = useCallback(
    (newSet: Set<string>, changedValue?: string, wasExpanded?: boolean) => {
      const cb = onValueChangeRef.current;
      if (cb) {
        if (selectionMode === "single") {
          const singleValue = Array.from(newSet)[0] ?? null;
          (cb as (value: string | null) => void)(singleValue);
        } else {
          (cb as (value: string[]) => void)(Array.from(newSet));
        }
      }

      if (
        announceExpanded &&
        changedValue !== undefined &&
        wasExpanded !== undefined
      ) {
        const action = wasExpanded ? "collapsed" : "expanded";
        announceRef.current(
          `Item ${action}. ${newSet.size} of ${itemCount} items expanded.`,
        );
      }
    },
    [selectionMode, itemCount, announceExpanded],
  );

  const computeNewValue = useCallback(
    (
      prev: Set<string>,
      value: string,
      isCurrentlyExpanded: boolean,
    ): Set<string> => {
      const newSet = new Set(prev);

      if (isCurrentlyExpanded) {
        if (selectionMode === "single" && !collapsible && newSet.size === 1) {
          return prev;
        }
        newSet.delete(value);
      } else {
        if (selectionMode === "single") {
          newSet.clear();
        }
        if (maxExpanded !== undefined && newSet.size >= maxExpanded) {
          return prev;
        }
        newSet.add(value);
      }

      return newSet;
    },
    [selectionMode, collapsible, maxExpanded],
  );

  const applyStateChange = useCallback(
    (
      newSet: Set<string>,
      changedValue?: string,
      wasExpanded?: boolean,
    ) => {
      const currentValues = expandedValuesRef.current;
      if (newSet === currentValues) return;

      if (!isControlled) {
        setInternalValue(newSet);
      }
      fireCallbacks(newSet, changedValue, wasExpanded);
    },
    [isControlled, fireCallbacks],
  );

  const performToggle = useCallback(
    (value: string, isCurrentlyExpanded: boolean) => {
      const current = expandedValuesRef.current;
      const newSet = computeNewValue(current, value, isCurrentlyExpanded);
      applyStateChange(newSet, value, isCurrentlyExpanded);
    },
    [computeNewValue, applyStateChange],
  );

  const toggleItem = useCallback(
    (value: string) => {
      const current = expandedValuesRef.current;
      const isCurrentlyExpanded = current.has(value);

      // The item this toggle would close. Opening another item in single mode
      // closes the open one, and that is a close like any other: asking the
      // guard only when the clicked item was the one collapsing let a click on
      // a sibling discard the guarded item — the unsaved form the guard exists
      // to protect.
      const closing: string | undefined = isCurrentlyExpanded
        ? value
        : selectionMode === "single"
          ? current.values().next().value
          : undefined;

      if (closing !== undefined && preventClose) {
        const result = preventClose(closing);
        if (result instanceof Promise) {
          setPendingItem(closing);

          const timeoutId = setTimeout(() => {
            setPendingItem(null);
            performToggle(value, isCurrentlyExpanded);
          }, preventCloseTimeout);

          result
            .then((shouldPrevent) => {
              clearTimeout(timeoutId);
              setPendingItem(null);
              if (!shouldPrevent) {
                performToggle(value, isCurrentlyExpanded);
              }
            })
            .catch(() => {
              clearTimeout(timeoutId);
              setPendingItem(null);
            });
          return;
        }
        if (result) return;
      }

      performToggle(value, isCurrentlyExpanded);
    },
    [preventClose, preventCloseTimeout, performToggle, selectionMode],
  );

  const expandAll = useCallback(() => {
    if (selectionMode !== "multiple") return;

    const items = getOrderedItems();
    const itemsToExpand = maxExpanded ? items.slice(0, maxExpanded) : items;
    const newSet = new Set(itemsToExpand);

    applyStateChange(newSet);

    if (announceExpanded) {
      announceRef.current(
        `All items expanded. ${itemsToExpand.length} of ${items.length} items expanded.`,
      );
    }
  }, [selectionMode, maxExpanded, getOrderedItems, applyStateChange, announceExpanded]);

  const collapseAll = useCallback(() => {
    if (selectionMode === "single" && !collapsible) return;

    const newSet = new Set<string>();
    applyStateChange(newSet);

    if (announceExpanded) {
      announceRef.current("All items collapsed.");
    }
  }, [selectionMode, collapsible, applyStateChange, announceExpanded]);

  const expand = useCallback(
    (value: string) => {
      const current = expandedValuesRef.current;
      if (current.has(value)) return;

      if (selectionMode === "single") {
        const newSet = new Set([value]);
        applyStateChange(newSet, value, false);
      } else {
        if (maxExpanded !== undefined && current.size >= maxExpanded) return;
        const newSet = new Set(current);
        newSet.add(value);
        applyStateChange(newSet, value, false);
      }
    },
    [selectionMode, maxExpanded, applyStateChange],
  );

  const collapse = useCallback(
    (value: string) => {
      const current = expandedValuesRef.current;
      if (!current.has(value)) return;

      if (selectionMode === "single" && !collapsible) return;

      const newSet = new Set(current);
      newSet.delete(value);
      applyStateChange(newSet, value, true);
    },
    [selectionMode, collapsible, applyStateChange],
  );

  const isExpanded = useCallback(
    (value: string) => expandedValues.has(value),
    [expandedValues],
  );

  return {
    expandedValues,
    expandedStore,
    toggleItem,
    expandAll,
    collapseAll,
    expand,
    collapse,
    isExpanded,
    pendingItem,
    internalValue,
    storageRead,
  };
}
