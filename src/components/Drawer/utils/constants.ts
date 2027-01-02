import type { DrawerClasses, DrawerSide } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_SIDE: DrawerSide = "start";
export const DEFAULT_SIZE = "300px";
export const DEFAULT_OVERLAY_COLOR = "black";
// Subtle scrim — keeps the page chrome (sidebar, toolbar) visible behind
// the drawer instead of blanking it out on a small screen.
export const DEFAULT_OVERLAY_OPACITY = 0.32;
export const DEFAULT_OVERLAY_BLUR = 0;
export const DEFAULT_ANIMATION_DURATION = 300;
export const DEFAULT_SWIPE_THRESHOLD = 0.4;
export const DEFAULT_SNAP_POINT_INDEX = 0;
export const SWIPE_DEADZONE = 10;
export const VELOCITY_THRESHOLD = 0.5;

export const DEFAULT_DRAWER_CLASSES: Required<DrawerClasses> = {
  root: "z-999999",
  overlay: "fixed inset-0 transition-opacity",
  content: "fixed z-999999 overflow-y-auto",
  /**
   * The grab handle, rendered only when `swipeable`, and split across two keys.
   *
   * A 36x4 bar inside a 20px-tall row: the bar is what a pointer user sees.
   * What they can hit is neither slot but the 96x20 strip between them
   * (DRAWER_HANDLE_HIT_CLASS), because the row takes no pointer events. They
   * are separate slots because they are separate promises — restyling the bar
   * should not shrink the target, and restyling the row should not redraw the
   * bar. Swipe was pointer-invisible before this:
   * the panel took `onPointerDown` and nothing said so, and a drag started on
   * body text selects the text instead. `select-none` and `cursor-grab` are the
   * two that make it a handle rather than decoration.
   *
   * No background: the row lies over the top of the consumer's own surface
   * (see DRAWER_HANDLE_ROW_CLASS), so the bar is drawn on the sheet. It used to
   * sit in a 20px band of panel padding with `bg-inherit`, and the panel has no
   * background of its own, so the bar floated on the dimmed page above the
   * sheet's top edge.
   */
  handle:
    "sticky flex items-center justify-center h-5 shrink-0 select-none cursor-grab active:cursor-grabbing",
  handleBar: "block h-1 w-9 rounded-full bg-cl-border-input",
};

/**
 * `DrawerCloseButton` has no `classes` slot of its own — the consumer places it
 * as a child, so `Drawer` never renders it and cannot merge a slot into it — and
 * a bare constant is the only shape left. Every other default in the library is
 * a `*_CLASSES` key; this is the one exception, and it is an exception because
 * of who renders the element, not because the key would be unwelcome. `Modal`
 * is NOT the precedent: its close button is a `closeTrigger` key, because
 * `Modal` renders its own.
 */
export const DRAWER_CLOSE_BUTTON_CLASS = "cursor-pointer";

/**
 * The handle row overlaps the first 20px of the consumer's content instead of
 * taking its own band: `-mb-5` cancels its height in flow, so a full-height
 * child still starts at the panel's top edge and is exactly the panel's height
 * (no overflow), and `sticky top-0` with `z-10` keeps the bar painted over that
 * child while the panel scrolls. A bare constant because `unstyled` strips
 * negative margins, and without it the row would push the child down again.
 */
export const DRAWER_HANDLE_ROW_CLASS = "top-0 z-10 -mb-5 pointer-events-none";

/**
 * The part of the handle row a pointer can hit: a 96x20 strip centred on the
 * bar. The row itself is `pointer-events-none` (above) because it spans the
 * full width of the consumer's surface, and a full-width hit area covered
 * whatever the consumer put in its top 20px — the header's close X lost its
 * top few pixels to the row, and a tap there started a drag instead of
 * closing. Only the middle is the handle now; the corners go to the content.
 * A consumer who wants the full-width target back can pass
 * `pointer-events-auto` in `classes.handle`. Its cursor comes from the row
 * (`cursor` inherits, and `:active` matches the ancestors of the pressed
 * element). A bare constant so `unstyled` keeps the target.
 */
export const DRAWER_HANDLE_HIT_CLASS =
  "pointer-events-auto flex h-full w-24 items-center justify-center";

export const UNSTYLED_DRAWER_CLASSES: Required<DrawerClasses> =
  structuralOnly(DEFAULT_DRAWER_CLASSES);
