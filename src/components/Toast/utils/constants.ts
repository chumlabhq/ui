import type { ToastVariant, ToastPosition, ToastClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const getRoleForVariant = (variant: ToastVariant): "alert" | "status" => {
  switch (variant) {
    case "error":
    case "warning":
      return "alert";
    case "success":
    case "info":
    default:
      return "status";
  }
};

export const defaultContainerStyles: Record<ToastVariant | "default", string> = {
  success:
    "bg-[var(--toast-success-bg,#195030)] border-[var(--toast-success-border,#195030)] text-[var(--toast-success-text,white)]",
  warning:
    "bg-[var(--toast-warning-bg,#665823)] border-[var(--toast-warning-border,#665823)] text-[var(--toast-warning-text,white)]",
  error:
    "bg-[var(--toast-error-bg,#82363a)] border-[var(--toast-error-border,#82363a)] text-[var(--toast-error-text,white)]",
  info: "bg-[var(--toast-info-bg,#213f70)] border-[var(--toast-info-border,#213f70)] text-[var(--toast-info-text,white)]",
  default:
    "bg-[var(--toast-default-bg,#374151)] border-[var(--toast-default-border,#374151)] text-[var(--toast-default-text,white)]",
};

export const positionClasses: Record<ToastPosition, string> = {
  "top-start": "top-4 start-4",
  "top-end": "top-4 end-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
  "bottom-start": "bottom-4 start-4",
  "bottom-end": "bottom-4 end-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
};

export const stackDirectionClasses: Record<"top" | "bottom", string> = {
  top: "flex-col",
  bottom: "flex-col-reverse",
};

/* Every provider's region carries this: F8 finds the others through it and
   moves through them in turn, and Escape with focus in a region goes to that
   region's toasts only. */
export const TOAST_REGION_ATTR = "data-toast-region";
/**
 * The toast region's own ring, reached only with F8: the library's ring, not
 * the browser's 1px outline. Left off under `unstyled`.
 */
export const TOAST_REGION_FOCUS =
  "rounded-cl-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg";

export const PROGRESS_KEYFRAMES = `@keyframes chumlab-toast-progress{from{width:100%}to{width:0%}}`;

export const DEFAULT_TOAST_CLASSES: Required<ToastClasses> = {
  // `max-w-md`: a long message wraps at a readable width instead of growing
  // the toast across the screen. A wider toast sets `classes.root` or `style`.
  root: "relative overflow-hidden rounded-cl-md border shadow-lg max-w-md",
  body: "flex items-start gap-3 p-4",
  track: "absolute bottom-0 start-0 end-0 h-1 bg-white/20",
  title: "font-medium text-sm",
  description: "text-sm mt-1 opacity-80",
  range: "h-full bg-white/40",
  // The `after:` box widens the hit area to 40px without moving anything: the
  // glyph's 24px box alone is small for a finger.
  closeTrigger: "relative after:absolute after:-inset-2 cursor-pointer shrink-0 p-1 rounded hover:bg-white/20 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80",
  icon: "text-white",
};

export const UNSTYLED_TOAST_CLASSES: Required<ToastClasses> =
  structuralOnly(DEFAULT_TOAST_CLASSES);
