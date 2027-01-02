import { memo } from "react";
import type { Tab } from "../utils/types.js";
import { useTabPanelContext } from "../utils/context.js";
import { cn } from "../../../utils/scopedCn.js";

interface TabButtonProps {
  tab: Tab;
  index: number;
  isActive: boolean;
  isTabbable: boolean;
  setTabRef: (index: number, el: HTMLButtonElement | null) => void;
  /**
   * Set by a wrapping Tooltip, which clones its child with the open tip's id.
   * The child is this component, not the `<button>`, so without forwarding it
   * the attribute was dropped and the tip never reached assistive tech.
   */
  "aria-describedby"?: string;
}

const TabButton = memo(function TabButton({
  tab,
  index,
  isActive,
  isTabbable,
  setTabRef,
  "aria-describedby": ariaDescribedBy,
}: TabButtonProps) {
  const ctx = useTabPanelContext();
  const isDisabled = ctx.disabled || tab.disabled;
  const count = Number(tab.count ?? 0);
  const hasCount = tab.count !== undefined;
  const shouldShowCount = hasCount && (ctx.showZeroCount || count > 0);
  const { classNames } = ctx;
  const showLabel = ctx.alwaysShowLabels || isActive;

  const iconElement = tab.icon != null && (
    <span
      className={cn(
        classNames.itemIcon,
      ) || undefined}
      data-state={isActive ? "active" : "inactive"}
      aria-hidden="true"
    >
      {tab.icon}
    </span>
  );

  const labelElement = showLabel && (
    <span
      className={cn(
        classNames.itemText,
      ) || undefined}
      data-state={isActive ? "active" : "inactive"}
    >
      {tab.label}
    </span>
  );

  const countElement = shouldShowCount && (
    <span
      className={cn(
        classNames.count,
      ) || undefined}
      data-state={isActive ? "active" : "inactive"}
      role="img"
      aria-label={`${count} items`}
    >
      {count}
    </span>
  );

  return (
    <button
      ref={(el) => {
        setTabRef(index, el);
      }}
      type="button"
      id={`${ctx.tabListId}-tab-${tab.id}`}
      role="tab"
      aria-selected={isActive}
      aria-controls={`${ctx.tabListId}-panel-${tab.id}`}
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      aria-label={!showLabel ? tab.label : undefined}
      aria-describedby={ariaDescribedBy || undefined}
      tabIndex={isTabbable ? 0 : -1}
      onClick={() => !isDisabled && ctx.onSelect(tab.id)}
      onKeyDown={(e) => ctx.onKeyDown(e, index)}
      className={cn(
        classNames.item,
      ) || undefined}
      data-state={isActive ? "active" : "inactive"}
      data-disabled={isDisabled || undefined}
      data-orientation={ctx.orientation}
    >
      {ctx.iconPosition === "start" && iconElement}
      {labelElement}
      {ctx.iconPosition === "end" && iconElement}
      {countElement}
      {isActive && classNames.indicator && (
        <span className={classNames.indicator} aria-hidden="true" />
      )}
    </button>
  );
});

TabButton.displayName = "TabButton";

export default TabButton;
