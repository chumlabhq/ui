import type { AccordionClasses, AccordionSize, AccordionVariant, AnimationEasing, StorageConfig , AccordionShimmerClasses} from "./types.js";
import { isBrowser } from "../../../utils/isBrowser.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_ACCORDION_CLASSES: Required<AccordionClasses> = {
  root: "w-full",
  item: "border-b border-cl-border last:border-b-0",
  trigger:
    "flex w-full items-center justify-between text-start font-medium transition-colors text-cl-text hover:bg-cl-bg-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cl-bg disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer aria-disabled:not-disabled:cursor-default aria-disabled:not-disabled:hover:bg-transparent aria-disabled:not-disabled:data-[state=closed]:cursor-not-allowed aria-disabled:not-disabled:data-[state=closed]:opacity-50",
  itemText: "flex-1 text-start",
  body: "text-cl-text-secondary",
  content: "",
  icon: "shrink-0",
  itemIndicator:
    "text-cl-text-tertiary transition-transform duration-200",
  description: "block text-cl-text-tertiary font-normal mt-0.5",
  itemIcon: "me-2 shrink-0",
  triggerActions: "mx-2 shrink-0",
  header: "",
};

export const UNSTYLED_ACCORDION_CLASSES: Required<AccordionClasses> =
  structuralOnly(DEFAULT_ACCORDION_CLASSES);


export const DEFAULT_ANIMATION_DURATION = 300;
export const DEFAULT_HEADING_LEVEL = 3 as const;
export const DEFAULT_ORIENTATION = "vertical" as const;
export const DEFAULT_LOOP = true;
export const DEFAULT_SIZE: AccordionSize = "md";
export const DEFAULT_VARIANT: AccordionVariant = "default";
export const DEFAULT_ANIMATION_EASING: AnimationEasing = "ease-in-out";
export const DEFAULT_ANNOUNCE_EXPANDED = false;

export const SIZE_CLASSES: Record<AccordionSize, { trigger: string; content: string; icon: string; subtitle: string }> = {
  sm: {
    // 31px on a phone otherwise; 44px is the touch minimum.
    trigger: "px-3 py-2 text-xs pointer-coarse:min-h-11",
    content: "px-3 py-2 text-xs",
    icon: "h-3 w-3",
    subtitle: "text-[10px]",
  },
  md: {
    trigger: "px-4 py-4 text-sm",
    content: "px-4 py-4 text-sm",
    icon: "h-4 w-4",
    subtitle: "text-xs",
  },
  lg: {
    trigger: "px-6 py-5 text-base",
    content: "px-6 py-5 text-base",
    icon: "h-5 w-5",
    subtitle: "text-sm",
  },
};

export const VARIANT_CLASSES: Record<AccordionVariant, { root: string; item: string; trigger: string }> = {
  default: {
    root: "",
    item: "border-b border-cl-border last:border-b-0",
    trigger: "hover:bg-cl-bg-hover",
  },
  bordered: {
    root: "border border-cl-border rounded-cl-md overflow-hidden",
    item: "border-b border-cl-border last:border-b-0",
    // The frame clips, so an outset ring would be cut off by it: bordered
    // showed a sliver along the top edge and separated showed nothing.
    trigger: "hover:bg-cl-bg-hover focus-visible:ring-inset focus-visible:ring-offset-0",
  },
  separated: {
    root: "space-y-2",
    item: "border border-cl-border rounded-cl-md overflow-hidden",
    trigger: "hover:bg-cl-bg-hover focus-visible:ring-inset focus-visible:ring-offset-0",
  },
  flush: {
    root: "",
    item: "",
    trigger: "hover:bg-transparent hover:text-cl-accent",
  },
};

export const PRINT_STYLES = `
@media print {
  [data-accordion-expand-print="true"] [aria-hidden="true"] {
    max-height: none !important;
    height: auto !important;
    opacity: 1 !important;
    visibility: visible !important;
    overflow: visible !important;
  }
  [data-accordion-expand-print="true"] [data-state="closed"] {
    max-height: none !important;
    height: auto !important;
    opacity: 1 !important;
    visibility: visible !important;
    overflow: visible !important;
  }
}
`;

/**
 * Resolved when the value is read or written, not while the component renders.
 * `resolveStorageConfig` runs inside a `useMemo`, so reaching for
 * `window.localStorage` there would branch the render path on the environment,
 * even though a storage handle cannot itself produce different markup.
 */
export const defaultStorage = (): Storage | undefined =>
  isBrowser ? window.localStorage : undefined;

export function getDefaultStorageConfig(): Omit<StorageConfig, "key"> {
  return {
    serialize: (values: string[]) => JSON.stringify(values),
    deserialize: (stored: string) => {
      try {
        return JSON.parse(stored);
      } catch {
        return [];
      }
    },
  };
}

/** AccordionShimmer's own default classes. */
export const DEFAULT_ACCORDION_SHIMMER_CLASSES: Required<AccordionShimmerClasses> = {
  root: "w-full",
  item: "",
  trigger: "flex items-center justify-between",
  itemText: "flex-1 space-y-2",
  titleBar: "h-4 rounded bg-cl-bg-skeleton animate-pulse",
  descriptionBar: "h-3 rounded bg-cl-bg-skeleton animate-pulse",
  icon: "rounded bg-cl-bg-skeleton shrink-0 ms-4 animate-pulse",
  body: "space-y-2",
};

export const UNSTYLED_ACCORDION_SHIMMER_CLASSES: Required<AccordionShimmerClasses> =
  structuralOnly(DEFAULT_ACCORDION_SHIMMER_CLASSES);
