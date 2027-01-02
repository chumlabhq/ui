import type { ModalClasses } from "./types.js";
import { structuralOnly } from "../../../utils/classLayers.js";

export const DEFAULT_MODAL_CLASSES: Required<ModalClasses> = {
  root: "fixed inset-0 z-50 flex items-center justify-center",
  overlay:
    "fixed inset-0 bg-black/32 dark:bg-black/60 backdrop-blur-sm transition-opacity",
  positioner:
    "fixed inset-0 overflow-y-auto z-10 p-2 sm:p-4 data-[centered]:flex data-[centered]:items-center-safe data-[centered]:justify-center",
  content:
    "w-full max-w-lg rounded-cl-lg shadow-2xl overflow-hidden bg-cl-bg-panel data-[fullscreen]:!fixed data-[fullscreen]:!inset-0 data-[fullscreen]:outline-none data-[fullscreen]:max-w-none data-[fullscreen]:m-0 data-[fullscreen]:rounded-none relative outline-none transition-all transform opacity-0 scale-95 data-[open]:opacity-100 data-[open]:scale-100",
  header: "flex items-start gap-3 p-6 pb-4",
  title: "font-semibold text-lg text-cl-text",
  description: "mt-1 text-sm text-cl-text-chrome-quiet",
  icon: "",
  closeTrigger:
    "shrink-0 inline-flex items-center justify-center p-1.5 rounded-cl-md hover:bg-cl-bg-hover transition-colors ms-auto cursor-pointer pointer-coarse:min-h-11 pointer-coarse:min-w-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
  closeIcon: "w-5 h-5 text-cl-text-tertiary",
  body: "px-6 pb-6",
};

export const UNSTYLED_MODAL_CLASSES: Required<ModalClasses> =
  structuralOnly(DEFAULT_MODAL_CLASSES);
