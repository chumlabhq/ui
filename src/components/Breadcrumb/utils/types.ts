import type { ReactNode, CSSProperties, HTMLAttributes } from "react";

export type TooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipAlign = "start" | "center" | "end";
/** Which end of the label an item's icon sits at: `start` before it, `end` after it. */
export type IconPosition = "start" | "end";

export interface BreadcrumbTooltipProps {
  side?: TooltipSide;
  align?: TooltipAlign;
  sideOffset?: number;
  maxWidth?: string | number;
  delayDuration?: number;
  showArrow?: boolean;
  contentClassName?: string;
  contentStyle?: CSSProperties;
}

/**
 * One step in the trail. The last item is the current page: plain text marked `aria-current="page"`, or a link if it has `href`. Every other item is a link when it has `href` and a button when it does not, and a disabled button when it is `disabled`.
 */
export interface BreadcrumbItem {
  /** Identifies the item. Callbacks carry this, not the index, so reordering the trail does not change what a click means. */
  id: string;
  /** The item's text, and its accessible name. */
  label: string;
  /** Renders the item as a link. Without it the item is a button, or plain text when it is the last item. */
  href?: string;
  /** Called when the item is activated. On an `href` item a plain click runs this instead of following the link, as `onItemClick` does; a Cmd/Ctrl, Shift or middle click still opens the link. */
  onClick?: () => void;
  /** An icon beside the label, placed by `iconPosition`. */
  icon?: ReactNode;
  /**
   * Which end of the label the icon sits at.
   *
   * @default "start" when icon is provided
   */
  iconPosition?: IconPosition;
  /** Renders the item but refuses activation. */
  disabled?: boolean;
  /** Replaces the label and icon entirely. */
  content?: ReactNode;
  /** Text shown while the item is hovered or has keyboard focus, whether or not its label is truncated. `showTooltips={false}` turns every item's tooltip off. */
  tooltip?: ReactNode;
  /** Placement and timing for that tooltip. */
  tooltipProps?: BreadcrumbTooltipProps;
}

export interface BreadcrumbClasses {
  /** Root container (nav element) */
  root?: string;
  /** Breadcrumb list (ol element) */
  list?: string;
  /** Non-active breadcrumb item */
  item?: string;
  /** Item rendered as anchor (has href) */
  link?: string;
  /** Separator element */
  separator?: string;
  /** An item's icon. */
  itemIcon?: string;
  /** Ellipsis container (li) */
  ellipsis?: string;
  /** The button standing in for the items that did not fit. */
  ellipsisTrigger?: string;
  /** The menu those collapsed items open into. */
  content?: string;
  /** One item inside that menu. */
  collapsedItem?: string;
}

export type DropdownSide = "top" | "bottom" | "left" | "right";

/**
 * Props for the Breadcrumb component.
 *
 * @example
 * ```tsx
 * <Breadcrumb items={[{ id: "home", label: "Home" }]} />
 * ```
 */
export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, "className" | "style" | "aria-label"> {
  items: BreadcrumbItem[];
  maxVisible?: number;
  /** Replaces the default chevron between items: text or an icon, rendered as given. `iconSize` sizes the default one. */
  separator?: ReactNode;
  onItemClick?: (item: BreadcrumbItem) => void;
  "aria-label"?: string;
  classes?: BreadcrumbClasses;
  unstyled?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Replaces the collapsed-items button's glyph. Rendered as given; `iconSize` sizes the default one. */
  ellipsisIcon?: ReactNode;
  iconSize?: number | string;
  showTooltips?: boolean;
  tooltipSide?: TooltipSide;
  tooltipOffset?: number;
  defaultTooltipProps?: BreadcrumbTooltipProps;
  ellipsisTooltip?: ReactNode;
  ellipsisTooltipProps?: BreadcrumbTooltipProps;
  dropdownSide?: DropdownSide;
  dropdownZIndex?: number;
  portalContainer?: HTMLElement | null;
  /** Keeps the collapsed-items menu mounted while closed. */
  keepMounted?: boolean;
  ellipsisAriaLabel?: string;
  onDropdownOpenChange?: (open: boolean) => void;
}
