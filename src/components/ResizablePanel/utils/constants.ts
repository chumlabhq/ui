import type { ResizablePanelClasses } from "./types.js";

import { structuralOnly } from "../../../utils/classLayers.js";
const DEFAULT_RESIZABLEPANEL_CLASSES: Required<ResizablePanelClasses> = {
  root: "relative",
  // The resting fill is the input-border token, the one the library keeps at
  // 3:1 on its surfaces for graphics that identify a control (WCAG 1.4.11): a
  // transparent handle left an invisible 8px strip a user found only by the
  // cursor changing. rounded-full keeps its ends inside a rounded panel edge.
  handle: "absolute touch-none select-none rounded-full bg-cl-border-input hover:bg-cl-border-input-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent data-[resizing]:bg-cl-accent data-[disabled]:opacity-0",
};

const UNSTYLED_RESIZABLEPANEL_CLASSES: Required<ResizablePanelClasses> =
  structuralOnly(DEFAULT_RESIZABLEPANEL_CLASSES);

export { DEFAULT_RESIZABLEPANEL_CLASSES, UNSTYLED_RESIZABLEPANEL_CLASSES };
