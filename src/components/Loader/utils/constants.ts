import { structuralOnly } from "../../../utils/classLayers.js";
import type {
  CircularLoaderClasses,
  LinearLoaderClasses,
  DotLoaderClasses,
  PulseLoaderClasses,
} from "./types.js";

export const DEFAULT_CIRCULAR_LOADER_CLASSES: Required<CircularLoaderClasses> = {
  root: "inline-flex shrink-0 text-cl-accent h-(--loader-size) w-(--loader-size)",
  control: "h-full w-full animate-spin [animation-duration:var(--loader-duration)]",
  // Only the default track fades: a `trackColor` is painted as given.
  track: "data-[default-track]:opacity-20",
  range: "",
};

export const UNSTYLED_CIRCULAR_LOADER_CLASSES: Required<CircularLoaderClasses> =
  structuralOnly(DEFAULT_CIRCULAR_LOADER_CLASSES);

export const DEFAULT_LINEAR_LOADER_CLASSES: Required<LinearLoaderClasses> = {
  // Keyed on the computed direction, not `rtl:`: that variant also matches any
  // descendant of [dir="rtl"], so an LTR island inside an RTL page would sweep
  // backwards from a left-anchored segment.
  root: "inline-block text-cl-accent [&:dir(rtl)]:[--cl-linear-loader-dir:-1]",
  range: "",
};

export const UNSTYLED_LINEAR_LOADER_CLASSES: Required<LinearLoaderClasses> =
  structuralOnly(DEFAULT_LINEAR_LOADER_CLASSES);

export const DEFAULT_DOT_LOADER_CLASSES: Required<DotLoaderClasses> = {
  root: "text-cl-accent",
  range: "",
};

export const UNSTYLED_DOT_LOADER_CLASSES: Required<DotLoaderClasses> =
  structuralOnly(DEFAULT_DOT_LOADER_CLASSES);

export const DEFAULT_PULSE_LOADER_CLASSES: Required<PulseLoaderClasses> = {
  root: "text-cl-accent",
  range: "",
};

export const UNSTYLED_PULSE_LOADER_CLASSES: Required<PulseLoaderClasses> =
  structuralOnly(DEFAULT_PULSE_LOADER_CLASSES);
