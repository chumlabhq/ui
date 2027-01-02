/** @jsxImportSource react */
/**
 * S5's behavioural probes: one per documented default that no fixture can show
 * by rendering alone.
 *
 * A probe is a fixture of its own with a way to drive the component and a way
 * to read it: fake timers for durations and delays, keys and clicks for loop,
 * expand and dismissal props, the document's own attributes for a scroll lock,
 * and a log the probe's callbacks write to. `documented-defaults.contract`
 * runs it three ways, the same as a fixture: the prop omitted, set to its
 * documented default, and set to another value. Omitted and set must read the
 * same, and the other value must read differently, or the probe has proved
 * nothing and fails as blind.
 */
import { act, fireEvent } from "@testing-library/react";
import { cloneElement, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../components/Accordion/index.js";
import { useToast } from "../../components/Toast/index.js";
import { RadioButton } from "../../components/RadioButton/index.js";
import { vi, type MockInstance } from "vitest";

export interface ProbeContext {
  container: HTMLElement;
  /** What the probe's callbacks wrote, in order. Part of the default read. */
  log: string[];
  /** Advances the fake clock inside `act`, so timers and their renders run. */
  advance(ms: number): Promise<void>;
  click(target: Element | null): Promise<void>;
  keyDown(target: Element | null, key: string, init?: KeyboardEventInit): Promise<void>;
  focus(target: Element | null): Promise<void>;
  change(target: Element | null, value: string): Promise<void>;
  hover(target: Element | null): Promise<void>;
  unhover(target: Element | null): Promise<void>;
  /** The element, or a failure naming the selector: a missed selector is never a skip. */
  q(selector: string, root?: ParentNode): Element;
}

export interface Probe {
  /** Why this probe can see the default: printed beside the verdict. */
  why: string;
  props?: Record<string, unknown> | ((log: string[]) => Record<string, unknown>);
  children?: ReactNode | ((log: string[]) => ReactNode);
  wrap?: (node: ReactNode) => ReactNode;
  act?: (ctx: ProbeContext) => Promise<void> | void;
  /** What is compared. Default: the document's attributes, the body's markup and the log. */
  read?: (ctx: ProbeContext) => string;
  /** The other value, where the generic rule picks none or one the probe cannot see. */
  other?: unknown;
}

const need = (target: Element | null, what: string): Element => {
  if (!target) throw new Error(`probe: ${what} found nothing`);
  return target;
};

export const probeContext = (container: HTMLElement, log: string[]): ProbeContext => ({
  container,
  log,
  async advance(ms) {
    await act(async () => {
      vi.advanceTimersByTime(ms);
    });
  },
  async click(target) {
    await act(async () => {
      fireEvent.pointerDown(need(target, "click"));
      fireEvent.mouseDown(need(target, "click"));
      fireEvent.pointerUp(need(target, "click"));
      fireEvent.mouseUp(need(target, "click"));
      fireEvent.click(need(target, "click"));
    });
  },
  async keyDown(target, key, init) {
    await act(async () => {
      fireEvent.keyDown(need(target, `keyDown ${key}`), { key, ...init });
      fireEvent.keyUp(need(target, `keyUp ${key}`), { key, ...init });
    });
  },
  async focus(target) {
    await act(async () => {
      (need(target, "focus") as HTMLElement).focus();
    });
  },
  async change(target, value) {
    await act(async () => {
      const el = need(target, "change") as HTMLInputElement;
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set;
      setter?.call(el, value);
      fireEvent.input(el, { target: { value } });
      fireEvent.change(el, { target: { value } });
    });
  },
  async hover(target) {
    await act(async () => {
      fireEvent.pointerEnter(need(target, "hover"));
      fireEvent.mouseEnter(need(target, "hover"));
      fireEvent.mouseOver(need(target, "hover"));
      fireEvent.pointerMove(need(target, "hover"));
    });
  },
  async unhover(target) {
    await act(async () => {
      fireEvent.pointerLeave(need(target, "unhover"));
      fireEvent.mouseLeave(need(target, "unhover"));
      fireEvent.mouseOut(need(target, "unhover"));
    });
  },
  q(selector, root = document) {
    return need(root.querySelector(selector), selector);
  },
});

/** The document's own attributes (a scroll lock writes them), the body's markup, and the log. */
export const defaultRead = (ctx: ProbeContext) => {
  const attrs = (el: Element) => [...el.attributes].map((a) => `${a.name}=${a.value}`).join(" ");
  return [
    `html ${attrs(document.documentElement)}`,
    `body ${attrs(document.body)}`,
    document.body.innerHTML,
    `log ${ctx.log.join(" | ")}`,
  ].join("\n");
};


/** Every layout spy a probe installs, restored after it by `restoreProbeSpies` and nothing else. */
const probeSpies: MockInstance[] = [];
const track = <T extends MockInstance>(spy: T): T => {
  probeSpies.push(spy);
  return spy;
};
export const restoreProbeSpies = () => {
  while (probeSpies.length) probeSpies.pop()!.mockRestore();
};

/** A DOMRect for a layout stub. */
export const rect = (top: number, height: number, left = 0, width = 240): DOMRect =>
  ({ top, bottom: top + height, left, right: left + width, width, height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

/** A surface (`data-side` from MenuSurface, `data-position` from the dropdowns) or anything else. */
const isSurface = (el: Element) => el.hasAttribute("data-side") || el.hasAttribute("data-position");

/**
 * Layout for a placement probe: jsdom measures every box as 0×0, so no side
 * ever fails to fit. The trigger sits `triggerTop` px down a 768 px window and
 * the surface is `surfaceHeight` tall.
 */
export const stubLayout = (triggerTop: number, surfaceHeight: number) =>
  track(
    vi
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: Element) {
      return isSurface(this) ? rect(0, surfaceHeight) : rect(triggerTop, 40);
    }),
  );

const TRIGGER = '[role="combobox"], [aria-haspopup]';
const openSurface = async (ctx: ProbeContext) => {
  // A real click focuses the trigger; fireEvent does not, and keys would land on <body>.
  await ctx.focus(ctx.q(TRIGGER));
  await ctx.click(ctx.q(TRIGGER));
  await ctx.advance(50);
};
const sideRead = () => {
  const el = document.querySelector("[data-side], [data-position]");
  return `side ${el?.getAttribute("data-side") ?? el?.getAttribute("data-position") ?? "none"}`;
};

/** Which side the surface opens on, with room on both: the preferred side is honoured. */
const sideProbe = (props: Record<string, unknown>): Probe => ({
  why: "trigger mid-window with room above and below, surface opened: data-side/data-position names the side",
  props,
  act: async (ctx) => {
    stubLayout(400, 100);
    await openSurface(ctx);
  },
  read: sideRead,
});

/** Preferred top, no room above: the surface flips unless the side is forced. */
const forceProbe = (props: Record<string, unknown>): Probe => ({
  why: "dropdownSide top with the trigger at the window's top edge: it flips to bottom unless forced",
  props: { ...props, dropdownSide: "top" },
  act: async (ctx) => {
    stubLayout(0, 300);
    await openSurface(ctx);
  },
  read: sideRead,
});

/**
 * SearchableDropdown's forced side yields when it cannot show the search row
 * and two options (the review's CD-style fix: a 56 px panel under lockScroll
 * could not be made taller), so the window's very top edge, where the top has
 * no room at all, now flips both ways and proves nothing. Here the top has
 * room for that floor but not for the whole 300 px panel: forced, it stays
 * on top and scrolls its list; unforced, it takes the roomier bottom.
 */
const roomyForceProbe = (props: Record<string, unknown>): Probe => ({
  why: "dropdownSide top, 250 px of room above for a 300 px panel: it flips to bottom unless forced, and the forced side has room for the search row and two options",
  props: { ...props, dropdownSide: "top" },
  act: async (ctx) => {
    stubLayout(250, 300);
    await openSurface(ctx);
  },
  read: sideRead,
});

/** An outside wheel while open: cancelled only under a scroll lock. */
const lockProbe = (props: Record<string, unknown>): Probe => ({
  why: "a cancelable wheel on the page while open: lockScroll cancels it",
  props,
  act: async (ctx) => {
    await openSurface(ctx);
    const wheel = new WheelEvent("wheel", { bubbles: true, cancelable: true });
    document.body.dispatchEvent(wheel);
    ctx.log.push(`wheel prevented ${wheel.defaultPrevented}`);
  },
  read: (ctx) => ctx.log.join(" | "),
});

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "bcherry", label: "Bcherry" },
  { value: "cherry", label: "Cherry" },
];

const highlighted = () => {
  const active = document.activeElement?.getAttribute("aria-activedescendant");
  const el = (active && document.getElementById(active)) || document.querySelector('[role="option"][data-highlighted]');
  return `highlighted ${el?.textContent?.trim() ?? "none"}`;
};

/** "b", a pause of 700 ms, then "c": past a 500 ms timeout the search restarts at "c" (Cherry), within 1001 it is "bc" (Bcherry). */
const typeaheadProbe = (props: Record<string, unknown>): Probe => ({
  why: "open, type b, wait 700 ms, type c: Cherry when the buffer timed out, Bcherry when it did not",
  props: { options: FRUITS, ...props },
  act: async (ctx) => {
    await openSurface(ctx);
    const target = document.activeElement ?? ctx.q(TRIGGER);
    await ctx.keyDown(target, "b");
    await ctx.advance(700);
    await ctx.keyDown(document.activeElement ?? target, "c");
  },
  read: highlighted,
  other: 1001,
});


/** The search box inside an open surface. */
const surfaceInput = () => document.querySelector("[data-side] input, [data-position] input");

/** An option or menu item in the open surface, by its text. */
const item = (text: string) =>
  [...document.querySelectorAll('[role="option"], [role^="menuitem"]')].find((el) => el.textContent?.includes(text)) ?? null;

/** Type "ap" into the open surface's search box and wait 350 ms: a 300 ms debounce has fired, a 601 ms one has not. */
const debounceProbe = (props: (log: string[]) => Record<string, unknown>): Probe => ({
  why: "open, type ap, wait 350 ms: the search callback has run under a 300 ms debounce and not under 601",
  props,
  act: async (ctx) => {
    await openSurface(ctx);
    await ctx.change(surfaceInput(), "ap");
    await ctx.advance(350);
  },
  read: (ctx) => `log ${ctx.log.join(" | ")}`,
  other: 601,
});

const searchLogger = (log: string[]) => async (query: string) => {
  log.push(`search ${query}`);
  return FRUITS;
};

/** What loads once the surface opens. */
const openLoadProbe = (why: string, props: (log: string[]) => Record<string, unknown>): Probe => ({
  why,
  props,
  act: openSurface,
  read: (ctx) => `log ${ctx.log.join(" | ")}`,
});

/** The surface opened with nothing else done: an empty `options` lists nothing, FRUITS lists four. */
const openedProbe = (why: string, props: Record<string, unknown>, other?: unknown): Probe => ({
  why,
  props,
  act: openSurface,
  ...(other !== undefined ? { other } : {}),
});


const dialogOpen = () => `dialog ${document.querySelector('[role="dialog"]') ? "open" : "closed"}`;
/** Where focus is: a button by its text, anything else by its tag (body's text is the whole page). */
const active = () => {
  const el = document.activeElement;
  return `active ${el?.tagName === "BUTTON" ? el.textContent?.trim() : el?.tagName}`;
};

/**
 * An outside "Opener" button controls the overlay: the probe focuses and
 * clicks it, the overlay opens, then Escape closes it, and the read says where
 * focus went.
 */
// eslint-disable-next-line react-refresh/only-export-components -- vitest only: nothing the dev server serves imports this file, so there is nothing to refresh
function OpenerHarness({ node }: { node: ReactElement<{ open?: boolean; onOpenChange?: (o: boolean) => void }> }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Opener
      </button>
      {cloneElement(node, { open, onOpenChange: setOpen })}
    </>
  );
}
const withOpener = (node: ReactNode) => (isValidElement(node) ? <OpenerHarness node={node as ReactElement<{ open?: boolean; onOpenChange?: (o: boolean) => void }>} /> : node);

const overlayProbes = (kind: "modal" | "drawer"): Record<string, Probe> => {
  const base = { title: "Title", "aria-label": "Dialog" };
  const open = { ...base, defaultOpen: true };
  const buttons = (
    <>
      <button type="button">First</button>
      <button type="button">Last</button>
    </>
  );
  const overlaySel = kind === "modal" ? "[data-modal-container]" : "[data-drawer-overlay]";
  return {
    defaultOpen: { why: "rendered with no open state: the dialog mounts only when defaultOpen", props: base, children: "Body", read: dialogOpen },
    closeOnOverlayClick: {
      why: "open, the backdrop clicked: the dialog closes unless closeOnOverlayClick is false",
      props: open,
      children: "Body",
      act: async (ctx) => {
        await ctx.click(ctx.q(overlaySel));
        await ctx.advance(1000);
      },
      read: dialogOpen,
    },
    closeOnEscape: {
      why: "open, Escape pressed: the dialog closes unless closeOnEscape is false",
      props: open,
      children: "Body",
      act: async (ctx) => {
        await ctx.advance(20);
        await ctx.keyDown(document.activeElement ?? document.body, "Escape");
        await ctx.advance(1000);
      },
      read: dialogOpen,
    },
    trapFocus: {
      why: "open, focus on the last button, Tab: focus wraps inside the dialog only when trapped",
      props: open,
      children: buttons,
      act: async (ctx) => {
        await ctx.advance(20);
        const last = [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent === "Last") ?? null;
        await ctx.focus(last);
        await ctx.keyDown(last, "Tab");
      },
      read: active,
    },
    restoreFocus: {
      why: "an outside button opens it, Escape closes it: focus returns to that button only when restoreFocus",
      props: base,
      children: "Body",
      wrap: withOpener,
      act: async (ctx) => {
        const opener = [...document.querySelectorAll("button")].find((b) => b.textContent === "Opener") ?? null;
        await ctx.focus(opener);
        await ctx.click(opener);
        await ctx.advance(50);
        await ctx.keyDown(document.activeElement ?? document.body, "Escape");
        await ctx.advance(1000);
      },
      read: active,
    },
    keepMounted: {
      why: "closed: the dialog's markup stays in the document only when keepMounted",
      props: base,
      children: "Body",
      read: (ctx) => `markup ${document.body.innerHTML.includes("Body")} ${ctx.container.ownerDocument.querySelectorAll("[data-drawer-panel], [data-modal-content]").length}`,
    },
  };
};

const prefix = (name: string, probes: Record<string, Probe>) =>
  Object.fromEntries(Object.entries(probes).map(([k, v]) => [`${name}.${k}`, v]));

/** Layout jsdom lacks: every element 1000 px tall and wide. */
const stubSize = () => {
  track(vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(1000));
  track(vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1000));
};

/** A slow touch drag down the handle of a bottom sheet: 300 of 1000 px over 2 s, well under the fling velocity. */
const dragSheet = async (ctx: ProbeContext, distance: number) => {
  stubSize();
  await ctx.advance(50);
  const handle = ctx.q("[data-drawer-handle]", document);
  const init = { pointerId: 1, pointerType: "touch", button: 0, buttons: 1, clientX: 100 };
  await act(async () => {
    fireEvent.pointerDown(handle, { ...init, clientY: 100 });
  });
  for (let y = 120; y <= 100 + distance; y += 20) {
    await ctx.advance(130);
    await act(async () => {
      fireEvent.pointerMove(handle, { ...init, clientY: y });
    });
  }
  await act(async () => {
    fireEvent.pointerUp(handle, { ...init, buttons: 0, clientY: 100 + distance });
  });
  await ctx.advance(1000);
};


/** The props React last gave an element: jsdom's CSSOM drops logical and newer properties. */
export const reactStyle = (el: Element | null): Record<string, unknown> => {
  const key = el && Object.keys(el).find((k) => k.startsWith("__reactProps"));
  return ((key ? (el as unknown as Record<string, { style?: Record<string, unknown> }>)[key]?.style : undefined) ?? {}) as Record<string, unknown>;
};

/** A tooltip 80×30 and everything else 200×40 at (100, 300), so side, offset and align each move the bubble. */
const stubTooltipLayout = () =>
  track(
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return this.getAttribute("role") === "tooltip" ? rect(0, 30, 0, 80) : rect(300, 40, 100, 200);
    }),
  );

const tooltipRead = () => {
  const el = document.querySelector('[role="tooltip"]');
  if (!el) return "tooltip none";
  const style = reactStyle(el);
  return `tooltip top ${String(style.top)} start ${String(style.insetInlineStart)}`;
};

/** Hover the first match of `selector`, let any delay pass, read where the bubble sits. */
const tooltipProbe = (why: string, props: Record<string, unknown>, selector: string, extra: Partial<Probe> = {}): Probe => ({
  why,
  props,
  act: async (ctx) => {
    stubTooltipLayout();
    await ctx.hover(ctx.q(selector));
    await ctx.advance(1000);
  },
  read: tooltipRead,
  ...extra,
});

const tipped = <T extends object>(items: T[]) => items.map((i) => ({ ...i, tooltip: "Tip" }));
const TAB_ITEMS = [
  { id: "one", label: "First" },
  { id: "two", label: "Second" },
  { id: "three", label: "Third" },
];
const STEP_ITEMS = [
  { id: "one", label: "Details" },
  { id: "two", label: "Payment" },
  { id: "three", label: "Done" },
];

const activeRead = () => {
  const el = document.activeElement;
  return `focus ${el?.textContent?.trim().slice(0, 20)} selected ${document.querySelector('[aria-selected="true"], [aria-current="step"]')?.textContent?.trim().slice(0, 20) ?? "none"}`;
};

/** Focus the `from`-th match and press `key`: where focus and selection land. */
const keyProbe = (why: string, props: Record<string, unknown>, selector: string, from: number, key: string, extra: Partial<Probe> = {}): Probe => ({
  why,
  props,
  act: async (ctx) => {
    const target = document.querySelectorAll(selector)[from] ?? null;
    if (!target) throw new Error(`no ${selector} at ${from}`);
    await ctx.focus(target);
    await ctx.keyDown(target, key);
    await ctx.advance(50);
  },
  read: activeRead,
  ...extra,
});

const ACCORDION_ITEMS = (
  <>
    {["a", "b", "c"].map((v) => (
      <AccordionItem key={v} value={v}>
        <AccordionTrigger>{`Item ${v}`}</AccordionTrigger>
        <AccordionContent>{`Content ${v}`}</AccordionContent>
      </AccordionItem>
    ))}
  </>
);


/** A synthetic clipboard event: jsdom has no DataTransfer on paste or copy. */
const clipboard = async (kind: "paste" | "copy", target: Element, text: string, log: string[]) => {
  await act(async () => {
    const fire = kind === "paste" ? fireEvent.paste : fireEvent.copy;
    fire(target, {
      clipboardData: {
        getData: () => text,
        setData: (_type: string, value: string) => log.push(`copied ${value}`),
      },
    });
  });
};

const blur = async (target: Element) => {
  await act(async () => {
    fireEvent.blur(target);
    fireEvent.focusOut(target);
  });
};

const PHONE_INPUT = 'input[type="tel"], input[inputmode="tel"], input:not([role])';
const phoneField = () => {
  const el = [...document.querySelectorAll("input")].find((i) => i.getAttribute("role") !== "combobox" && !i.closest("[data-side], [data-position]"));
  if (!el) throw new Error(`no phone input (${PHONE_INPUT})`);
  return el;
};

/** One toast with no duration of its own, shown on mount. */
// eslint-disable-next-line react-refresh/only-export-components -- vitest only: nothing the dev server serves imports this file, so there is nothing to refresh
function ShowPlain() {
  const toast = useToast();
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    toast.info("Plain");
  }, [toast]);
  return null;
}
const toastCount = () => `toasts ${[...document.querySelectorAll("p")].filter((p) => p.textContent === "Plain").length}`;

const GB: Record<string, string> = { value: "GB", label: "United Kingdom", flag: "GB", dialCode: "+44", name: "United Kingdom" };


const T_ROWS = [
  { id: "1", name: "Grace", role: "Admiral" },
  { id: "2", name: "Ada", role: "Engineer" },
  { id: "3", name: "Alan", role: "Mathematician" },
  { id: "4", name: "Edsger", role: "Scientist" },
];
const T_COLUMNS = [
  { id: "name", accessorKey: "name", header: "Name" },
  { id: "role", accessorKey: "role", header: "Role" },
];
const tableBase = { data: T_ROWS, columns: T_COLUMNS, getRowId: (r: { id: string }) => r.id, "aria-label": "People" };
const rowOrder = () => `rows ${[...document.querySelectorAll("tbody tr")].map((r) => r.textContent?.slice(0, 6)).join(",")}`;
const logRead = (ctx: ProbeContext) => `log ${ctx.log.join(" | ")}`;

/** A row hovered, then left: the leave is reported unless the floating actions or a popup hold the hover. */
const holdHoverProbe = (why: string): Probe => ({
  why,
  props: (log) => ({ ...tableBase, onRowHover: (i: number | null) => log.push(`hover ${i}`) }),
  act: async (ctx) => {
    const row = ctx.q("tbody tr");
    await ctx.hover(row);
    await ctx.unhover(row);
  },
  read: logRead,
});

/** A scroll on every element of the table: jsdom's zero geometry puts each at its end. */
const scrollAll = async (ctx: ProbeContext) => {
  await act(async () => {
    for (const el of [ctx.container, ...ctx.container.querySelectorAll("*")]) el.dispatchEvent(new Event("scroll"));
  });
};

/** A component rendered with these props and nothing driven: the default shows in the markup. */
const bare = (why: string, props: Record<string, unknown> = {}, extra: Partial<Probe> = {}): Probe => ({ why, props, ...extra });

/** Probes keyed `Entry.prop`, as the contract names its rows. */
export const PROBES: Record<string, Probe> = {
  // BrandLogo is site-only and has no fixture module: each mark rendered bare.
  "BrandLogo/LogoMark.size": bare("the mark rendered bare: its image's size"),
  "BrandLogo/LogoMark.className": bare("the mark rendered bare: its image's class"),
  "BrandLogo/LogoWordmark.className": bare("the wordmark rendered bare: its class"),
  "BrandLogo/LogoFull.size": bare("the full logo rendered bare: the mark's size"),
  "BrandLogo/LogoFull.className": bare("the full logo rendered bare: its class"),
  "BrandLogo/LogoFull.textClassName": bare("the full logo rendered bare: the wordmark's class"),

  "Avatar.maxInitials": bare("a four-word name: two initials at 2, all four at 5", { name: "Ada Byron King Lovelace" }),
  "Avatar.size": bare("an initials avatar with no image to load, so nothing settles between renders", { name: "Ada Lovelace" }),
  "Avatar/AvatarBadge.max": bare("a count of 150: 99+ at 99, 150 at 199", { count: 150 }),
  "Avatar/AvatarBadge.showZero": bare("a count of 0: hidden unless showZero", { count: 0 }),

  "Input.showCount": bare("with maxLength, the count renders only under showCount", { "aria-label": "Bio", maxLength: 20, defaultValue: "Hi" }),
  "TextArea.showCount": bare("with maxLength, the count renders only under showCount", { "aria-label": "Bio", maxLength: 20, defaultValue: "Hi" }),
  "Switch.value": bare("a named switch that is on submits its value", { name: "notify", defaultChecked: true, "aria-label": "Notify" }),
  "RadioButton.defaultValue": bare("two radios: none checked at \"\", the second checked at \"b\"", {
    "aria-label": "Plan",
    name: "plan",
    children: (
      <>
        <RadioButton value="a" label="Basic" />
        <RadioButton value="b" label="Pro" />
      </>
    ),
  }, { other: "b" }),

  ...Object.fromEntries(
    (["Dropdown", "SearchableDropdown", "MultiSelectDropdown", "MultiSelectSearchableDropdown"] as const).flatMap((c) => [
      [`${c}.dropdownSide`, sideProbe({ options: FRUITS, "aria-label": "Fruit" })],
      [`${c}.forceDropdownSide`, forceProbe({ options: FRUITS, "aria-label": "Fruit" })],
      [`${c}.lockScroll`, lockProbe({ options: FRUITS, "aria-label": "Fruit" })],
      // The searchable two run type-ahead only with the search box hidden: shown, a letter goes to the query.
      [`${c}.typeaheadTimeout`, typeaheadProbe({ "aria-label": "Fruit", ...(c.includes("Searchable") ? { showSearch: false } : {}) })],
    ]),
  ),
  // After the shared rows above, so these replace the shared forceProbe.
  "SearchableDropdown.forceDropdownSide": roomyForceProbe({ options: FRUITS, "aria-label": "Fruit" }),
  // Dropdown's forced side now yields the same way when it has no room for two
  // rows, so the window's top edge flips both ways there too.
  "Dropdown.forceDropdownSide": roomyForceProbe({ options: FRUITS, "aria-label": "Fruit" }),
  "CascadingDropdown.dropdownSide": sideProbe({ options: FRUITS, "aria-label": "Fruit" }),
  "CascadingDropdown.lockScroll": lockProbe({ options: FRUITS, "aria-label": "Fruit" }),
  "DatePicker.dropdownSide": sideProbe({ "aria-label": "Date" }),
  "DatePicker.forceDropdownSide": forceProbe({ "aria-label": "Date" }),
  "DatePicker.lockScroll": lockProbe({ "aria-label": "Date" }),
  "TimePicker.dropdownSide": sideProbe({ "aria-label": "Time" }),
  "TimePicker.forceDropdownSide": forceProbe({ "aria-label": "Time" }),
  "TimePicker.lockScroll": lockProbe({ "aria-label": "Time" }),
  "Dropdown.clearable": bare("a value is set: the clear button renders only when clearable", { options: FRUITS, defaultValue: "apple", "aria-label": "Fruit" }),
  "SearchableDropdown.clearable": bare("a value is set: the clear button renders only when clearable", { options: FRUITS, defaultValue: "apple", "aria-label": "Fruit" }),
  "Dropdown.loadOnOpen": openLoadProbe("opened: loadOptions runs only with loadOnOpen, which it requires", (log) => ({
    "aria-label": "Fruit",
    loadOptions: async () => {
      log.push("load");
      return FRUITS;
    },
  })),
  "MultiSelectDropdown.loadOnOpen": openLoadProbe("opened: loadOptions runs only with loadOnOpen, which it requires", (log) => ({
    "aria-label": "Fruit",
    loadOptions: async () => {
      log.push("load");
      return FRUITS;
    },
  })),
  "Dropdown.loadingContent": openedProbe("opened with loadOnOpen while loadOptions is still pending: the loading content shows", {
    "aria-label": "Fruit",
    loadOnOpen: true,
    loadOptions: () => new Promise(() => {}),
  }),
  "MultiSelectDropdown.maxVisible": bare("four selected: three chips and +1 at 3, all four at 7", {
    options: FRUITS,
    defaultValue: ["apple", "banana", "bcherry", "cherry"],
    "aria-label": "Fruit",
  }),
  "MultiSelectSearchableDropdown.maxVisible": bare("four selected: three chips and +1 at 3, all four at 7", {
    options: FRUITS,
    defaultValue: ["apple", "banana", "bcherry", "cherry"],
    "aria-label": "Fruit",
  }),
  "SearchableDropdown.searchDebounce": debounceProbe((log) => ({ "aria-label": "Fruit", searchOptions: searchLogger(log) })),
  "MultiSelectSearchableDropdown.searchDebounce": debounceProbe((log) => ({ "aria-label": "Fruit", searchOptions: searchLogger(log) })),
  "CascadingDropdown.searchDebounce": debounceProbe((log) => ({
    "aria-label": "Fruit",
    options: FRUITS,
    showMenuSearch: true,
    searchMenu: async (query: string) => {
      log.push(`search ${query}`);
      return FRUITS;
    },
  })),
  "SearchableDropdown.initialOptions": openedProbe(
    "searchOptions with nothing typed: the surface lists initialOptions",
    { "aria-label": "Fruit", searchOptions: async () => FRUITS },
    [FRUITS[0]],
  ),
  "MultiSelectSearchableDropdown.initialOptions": openedProbe(
    "searchOptions with nothing typed: the surface lists initialOptions",
    { "aria-label": "Fruit", searchOptions: async () => FRUITS },
    [FRUITS[0]],
  ),
  "SearchableDropdown.loadInitialOnOpen": openLoadProbe("opened: loadInitialOptions runs only with loadInitialOnOpen, which it requires", (log) => ({
    "aria-label": "Fruit",
    searchOptions: async () => FRUITS,
    loadInitialOptions: async () => {
      log.push("initial");
      return FRUITS;
    },
  })),
  "MultiSelectSearchableDropdown.loadInitialOnOpen": openLoadProbe("opened: loadInitialOptions runs only with loadInitialOnOpen, which it requires", (log) => ({
    "aria-label": "Fruit",
    searchOptions: async () => FRUITS,
    loadInitialOptions: async () => {
      log.push("initial");
      return FRUITS;
    },
  })),
  ...Object.fromEntries(
    (["Dropdown", "SearchableDropdown", "MultiSelectDropdown", "MultiSelectSearchableDropdown", "CascadingDropdown"] as const).map((c) => [
      `${c}.options`,
      openedProbe("the surface opened: no options lists nothing, four list four", { "aria-label": "Fruit" }, FRUITS),
    ]),
  ),
  "CascadingDropdown.closeOnSelect": {
    why: "open and pick Banana: the menu closes unless closeOnSelect is false",
    props: { options: FRUITS, "aria-label": "Fruit" },
    act: async (ctx) => {
      await openSurface(ctx);
      await ctx.click(item("Banana"));
      await ctx.advance(50);
    },
    read: () => `open ${Boolean(document.querySelector("[data-side]"))}`,
  },
  ...prefix("Modal", overlayProbes("modal")),
  ...prefix("Drawer", overlayProbes("drawer")),
  "Modal.showIcon": bare("open with an icon: it renders only with showIcon", { title: "Title", defaultOpen: true, icon: <span>ICON</span> }),
  "Modal.lockScroll": bare("open: body overflow is hidden under the scroll lock", { title: "Title", defaultOpen: true }),
  "Modal.maxNestingLevel": bare("an explicit nesting level of 5: at the cap the modal does not render, under a higher cap it does", {
    title: "Title",
    defaultOpen: true,
    nestingLevel: 5,
  }),
  "Drawer.overlayBlur": {
    why: "open: the overlay carries a backdrop blur of overlayBlur px (read from the React style prop, which jsdom's CSSOM drops)",
    props: { title: "Title", defaultOpen: true },
    act: (ctx) => ctx.advance(1000),
    read: () => {
      const el = document.querySelector("[data-drawer-overlay]") as HTMLElement | null;
      const style = reactStyle(el);
      return `blur ${String(style.backdropFilter ?? "none")}`;
    },
  },
  "Drawer.swipeThreshold": {
    why: "a bottom sheet dragged 30% of its height, slowly: it stays open at 0.4 and closes at 0.2",
    props: { title: "Title", defaultOpen: true, swipeable: true, side: "bottom" },
    children: "Body",
    act: (ctx) => dragSheet(ctx, 300),
    read: dialogOpen,
    other: 0.2,
  },
  "Drawer.defaultSnapPointIndex": {
    why: "snap points 0.25/0.5/1, open and settled: the sheet's height follows the starting index",
    props: { title: "Title", defaultOpen: true, snapPoints: [0.25, 0.5, 1] },
    act: (ctx) => ctx.advance(1000),
  },
  "Tooltip.delayDuration": {
    why: "hovered, then 250 ms: open under a 200 ms delay, not under 1000",
    props: { content: "Tip" },
    children: <button type="button">Trigger</button>,
    act: async (ctx) => {
      await ctx.hover(ctx.q("button"));
      await ctx.advance(250);
    },
    read: () => `tooltip ${document.querySelector('[role="tooltip"]') ? "open" : "closed"}`,
    other: 1000,
  },
  "Tooltip.hideDelayDuration": {
    why: "open, unhovered, then 150 ms: closed under a 100 ms delay, still open under 1000",
    props: { content: "Tip" },
    children: <button type="button">Trigger</button>,
    act: async (ctx) => {
      await ctx.hover(ctx.q("button"));
      await ctx.advance(1000);
      await ctx.unhover(ctx.q("button"));
      await ctx.advance(150);
    },
    read: () => `tooltip ${document.querySelector('[role="tooltip"]') ? "open" : "closed"}`,
    other: 1000,
  },
  "Tooltip.align": { ...tooltipProbe("hovered with stubbed layout: the bubble's inline start follows align", { content: "Tip" }, "button"), children: <button type="button">Trigger</button> },
  "Tooltip.alignOffset": {
    ...tooltipProbe("aligned start, hovered with stubbed layout: the bubble's inline start moves by alignOffset", { content: "Tip", align: "start" }, "button"),
    children: <button type="button">Trigger</button>,
  },
  "TabPanel.showTooltips": tooltipProbe("tabs with tooltips, an inactive one hovered (the active tab's tooltip is disabled): a bubble only with showTooltips", { tabs: tipped(TAB_ITEMS) }, '[role="tab"][aria-selected="false"]'),
  "TabPanel.tooltipSide": tooltipProbe("tabs with tooltips, an inactive one hovered (the active tab's tooltip is disabled): the bubble's top follows the side", { tabs: tipped(TAB_ITEMS) }, '[role="tab"][aria-selected="false"]'),
  "TabPanel.tooltipOffset": tooltipProbe("tabs with tooltips, an inactive one hovered (the active tab's tooltip is disabled): the bubble's top moves by the offset", { tabs: tipped(TAB_ITEMS) }, '[role="tab"][aria-selected="false"]'),
  "TabPanel.showZeroCount": bare("a tab with a count of 0: the badge renders only with showZeroCount", {
    tabs: [{ id: "one", label: "First", count: 0 }, { id: "two", label: "Second" }],
  }),
  "TabPanel.activationMode": keyProbe("first tab focused, ArrowRight: automatic selects the second, manual only focuses it", { tabs: TAB_ITEMS }, '[role="tab"]', 0, "ArrowRight"),
  "TabPanel.loop": keyProbe("last tab focused, ArrowRight: focus wraps to the first only with loop", { tabs: TAB_ITEMS }, '[role="tab"]', 2, "ArrowRight"),
  "Stepper.showTooltips": tooltipProbe("steps with tooltips, the first hovered: a bubble only with showTooltips", { steps: tipped(STEP_ITEMS), defaultValue: "three" }, "button"),
  "Stepper.tooltipDefaults": tooltipProbe(
    "steps with tooltips shown, the first hovered: the bubble's top follows tooltipDefaults' side",
    { steps: tipped(STEP_ITEMS), defaultValue: "three", showTooltips: true },
    "button",
    { other: { side: "bottom" } },
  ),
  "Stepper.activationMode": keyProbe("first step focused, ArrowRight: manual only moves focus, automatic selects", { steps: STEP_ITEMS, defaultValue: "three" }, "button", 0, "ArrowRight"),
  "Stepper.loop": keyProbe("last step focused, ArrowRight: focus wraps to the first only with loop", { steps: STEP_ITEMS, defaultValue: "three" }, "button", 2, "ArrowRight"),
  "Breadcrumb.maxVisible": bare("eight crumbs: four show with an ellipsis at 4, five at 5", {
    items: Array.from({ length: 8 }, (_, i) => ({ id: `c${i}`, label: `Crumb ${i}`, href: `/c${i}` })),
  }),
  "Breadcrumb.showTooltips": tooltipProbe("crumbs with tooltips, the first hovered: a bubble only with showTooltips", { items: tipped([{ id: "a", label: "Home", href: "/" }, { id: "b", label: "Here" }]) }, "a"),
  "Breadcrumb.tooltipSide": tooltipProbe("crumbs with tooltips, the first hovered: the bubble's top follows the side", { items: tipped([{ id: "a", label: "Home", href: "/" }, { id: "b", label: "Here" }]) }, "a"),
  "Breadcrumb.tooltipOffset": tooltipProbe("crumbs with tooltips, the first hovered: the bubble's top moves by the offset", { items: tipped([{ id: "a", label: "Home", href: "/" }, { id: "b", label: "Here" }]) }, "a"),
  "Breadcrumb.keepMounted": bare("collapsed and closed: the ellipsis menu stays in the document only when keepMounted", {
    items: Array.from({ length: 8 }, (_, i) => ({ id: `c${i}`, label: `Crumb ${i}`, href: `/c${i}` })),
    maxVisible: 3,
  }),
  "Accordion.loop": keyProbe("last trigger focused, ArrowDown: focus wraps to the first only with loop", { selectionMode: "multiple" }, "button", 2, "ArrowDown", { children: ACCORDION_ITEMS }),
  "Accordion.defaultExpandAll": bare("multiple selection, uncontrolled: every item opens only with defaultExpandAll", { selectionMode: "multiple" }, { children: ACCORDION_ITEMS }),
  "Accordion.preventCloseTimeout": {
    why: "item a open, its close vetoed by a promise that never settles, 15 s later: the timeout closed it at 10 s, not at 20",
    // Multiple: single mode is not collapsible by default, so the click would never try to close it.
    props: { selectionMode: "multiple", defaultValue: ["a"], preventClose: () => new Promise<boolean>(() => {}) },
    children: ACCORDION_ITEMS,
    act: async (ctx) => {
      await ctx.click(ctx.q("button"));
      await ctx.advance(15000);
    },
    read: () => `expanded ${document.querySelector('button[aria-expanded="true"]')?.textContent ?? "none"}`,
    other: 20000,
  },
  "InternationalPhoneInput.clearable": bare("a number entered: the clear button renders only when clearable", {
    defaultValue: { countryCode: "GB", phoneNumber: "2071234567" },
  }),
  "InternationalPhoneInput.validateOnBlur": {
    why: "two digits typed, then blurred: the invalid-number message shows only with validateOnBlur",
    props: { defaultCountry: "GB" },
    act: async (ctx) => {
      await ctx.change(phoneField(), "12");
      await blur(phoneField());
    },
  },
  "InternationalPhoneInput.pasteDetection": {
    why: "a +44 number pasted into a US field: the country switches to GB only with pasteDetection",
    props: { defaultCountry: "US" },
    act: async (ctx) => {
      await clipboard("paste", phoneField(), "+44 20 7123 4567", ctx.log);
    },
  },
  "InternationalPhoneInput.copyFormat": {
    why: "a GB number copied: the clipboard gets it in the copyFormat",
    props: { defaultValue: { countryCode: "GB", phoneNumber: "2071234567" } },
    act: async (ctx) => {
      await clipboard("copy", phoneField(), "", ctx.log);
    },
    read: (ctx) => ctx.log.join(" | "),
  },
  "InternationalPhoneInput.countryDropdownPlaceholder": bare(
    "a country list without the fallback US and an unknown default: no country is selected, so the dropdown shows its placeholder",
    { countries: [GB], defaultCountry: "zz" },
  ),
  "OtpInput.length": bare("rendered bare: one box per digit of length", { "aria-label": "Code" }),
  "OtpInput.allowPaste": {
    why: "123456 pasted into the first box: the boxes fill only with allowPaste",
    props: { "aria-label": "Code" },
    act: async (ctx) => {
      await clipboard("paste", ctx.q("input"), "123456", ctx.log);
    },
  },
  "OtpInput.autoFocusFirst": {
    why: "mounted: the first box has focus only with autoFocusFirst",
    props: { "aria-label": "Code" },
    act: (ctx) => ctx.advance(50),
    read: () => `focus ${document.activeElement?.tagName} ${document.activeElement?.getAttribute("aria-label") ?? ""}`,
  },
  "Pagination.defaultValue": bare("five pages, uncontrolled: the current page is defaultValue", { totalPages: 5 }),
  "Pagination.showRowsPerPage": bare("rowsPerPage given: the selector renders only with showRowsPerPage", { rowsPerPage: 10 }),
  "Pagination.keepMounted": bare("the selector closed: its menu stays in the document only when keepMounted", { showRowsPerPage: true, rowsPerPage: 10 }),
  "Slider.minStepsBetweenThumbs": {
    why: "range 29-30, the low thumb pushed right: it reaches 30 with no gap, stays at 29 under a gap of one step",
    props: { defaultValue: [29, 30], "aria-label": "Range" },
    act: async (ctx) => {
      const thumb = document.querySelectorAll('[role="slider"]')[0] ?? null;
      await ctx.focus(thumb);
      await ctx.keyDown(thumb, "ArrowRight");
    },
    read: () => `values ${[...document.querySelectorAll('[role="slider"]')].map((t) => t.getAttribute("aria-valuenow")).join(",")}`,
  },
  "Slider.tooltipAlways": bare("showTooltip on, nothing hovered: the value bubble renders only with tooltipAlways", { showTooltip: true, defaultValue: 40, "aria-label": "Value" }),
  "ResizablePanel.step": {
    why: "the separator focused, ArrowRight: the size moves by step",
    children: <div>Panel</div>,
    act: async (ctx) => {
      const sep = ctx.q('[role="separator"]');
      await ctx.focus(sep);
      await ctx.keyDown(sep, "ArrowRight");
    },
    read: () => `size ${document.querySelector('[role="separator"]')?.getAttribute("aria-valuenow")}`,
  },
  "DatePicker.outsideDaysSelectable": {
    why: "opened on June 2026, the first outside day clicked: onValueChange fires only when outside days are selectable",
    props: (log) => ({
      "aria-label": "Date",
      defaultValue: new Date(2026, 5, 10),
      onValueChange: (d: Date | null) => log.push(`value ${d ? `${d.getMonth() + 1}/${d.getDate()}` : "null"}`),
    }),
    act: async (ctx) => {
      await openSurface(ctx);
      await ctx.click(ctx.q("[data-outside]", document));
      await ctx.advance(50);
    },
    read: (ctx) => `log ${ctx.log.join(" | ")}`,
  },
  "DatePicker.showMarkerTooltip": {
    why: "opened on June 2026 with a marker on the 15th, the marked day hovered: its tooltip renders only with showMarkerTooltip",
    props: { "aria-label": "Date", defaultValue: new Date(2026, 5, 10), markers: [{ date: new Date(2026, 5, 15), label: "Launch" }] },
    act: async (ctx) => {
      await openSurface(ctx);
      await ctx.hover(ctx.q("[data-marked]", document));
      await vi.dynamicImportSettled();
      await ctx.advance(500);
      await vi.dynamicImportSettled();
      await ctx.advance(500);
    },
    read: () => `tooltip ${document.querySelector('[role="tooltip"]')?.textContent ?? "none"}`,
  },
  "Toast.pauseOnHover": {
    why: "a 1000 ms toast hovered at once, 3000 ms later: dismissed only when hover does not pause it",
    props: (log) => ({ id: "t", message: "Saved", duration: 1000, onDismiss: () => log.push("dismissed") }),
    act: async (ctx) => {
      await ctx.hover(ctx.container.firstElementChild);
      await ctx.advance(3000);
    },
    read: (ctx) => `log ${ctx.log.join(" | ")}`,
  },
  "Toast/ToastProvider.defaultDuration": {
    why: "a toast with no duration of its own, 7000 ms later: gone under 5000, still up under 10000",
    children: <ShowPlain />,
    act: async (ctx) => {
      await ctx.advance(50);
      await ctx.advance(7000);
    },
    read: toastCount,
    other: 10000,
  },
  "Toast/ToastProvider.closeOnEscape": {
    why: "a toast up, Escape on the page: dismissed only with closeOnEscape",
    props: { defaultDuration: 600000 },
    children: <ShowPlain />,
    act: async (ctx) => {
      await ctx.advance(50);
      await ctx.keyDown(document.body, "Escape");
      await ctx.advance(2000);
    },
    read: toastCount,
  },
  "Accordion/AccordionContent.keepMounted": {
    why: "an item never opened: its panel is in the document only when kept mounted, not when \"visited\"",
    children: "Panel",
    other: true,
    wrap: (node) => (
      <Accordion selectionMode="multiple">
        <AccordionItem value="a">
          <AccordionTrigger>Item a</AccordionTrigger>
          {node}
        </AccordionItem>
      </Accordion>
    ),
    read: () => `panel ${document.body.textContent?.includes("Panel")}`,
  },
  "Avatar/AvatarGroup.layout": bare("three avatars, no layout set: the arrangement is layout's", {}, {
    children: ["Ada", "Grace", "Alan"].map((n) => <span key={n}>{n}</span>),
  }),
  "Avatar/AvatarGroup.classes": bare("three avatars: a root class set in classes reaches the group", {}, {
    children: ["Ada", "Grace", "Alan"].map((n) => <span key={n}>{n}</span>),
    other: { root: "probe-root" },
  }),
  "Avatar/AvatarGroupCount.variant": bare("a count of 3, no variant set: the pill's colours are variant's", { count: 3 }),
  "Stepper.steps": bare("no steps given: nothing listed; three given: three", {}, { other: STEP_ITEMS }),
  "Table.maxPinnedColumns": bare("four pinnable columns, three pinned: the fourth's pin button is disabled at a cap of 3, not at 4", {
    data: [{ id: "1", a: "A", b: "B", c: "C", d: "D" }],
    columns: ["a", "b", "c", "d"].map((k) => ({ id: k, accessorKey: k, header: k.toUpperCase() })),
    getRowId: (r: { id: string }) => r.id,
    pinnableColumns: ["a", "b", "c", "d"],
    pinnedColumns: ["a", "b", "c"],
    onPinnedColumnsChange: () => {},
  }),
  "Table.floatingActionsHovered": holdHoverProbe("a row hovered then left: the leave reaches onRowHover unless floatingActionsHovered holds it"),
  "Table.popupOpen": holdHoverProbe("a row hovered then left: the leave reaches onRowHover unless popupOpen holds it"),
  "Table.manualSorting": bare("sortable, sorted by name: the rows come back sorted unless sorting is manual (server-side)", {
    ...tableBase,
    sortable: true,
    sorting: [{ id: "name", desc: false }],
    onSortingChange: () => {},
  }, { read: rowOrder }),
  "Table.selectAllMode": {
    why: "grouped by role, the header box clicked: \"page\" also marks the group rows selected, \"all\" the data rows alone (Table never paginates, so grouping is the only difference)",
    props: { ...tableBase, selectionMode: "multiple", groupBy: ["role"] },
    act: async (ctx) => {
      await ctx.click(ctx.q('thead input[type="checkbox"]'));
    },
  },
  "Table.editable": {
    why: "a cell double-clicked: an edit input opens only when editable",
    props: tableBase,
    act: async (ctx) => {
      await act(async () => {
        fireEvent.doubleClick(ctx.q("tbody td"));
      });
    },
    read: () => `editing ${document.querySelectorAll("[data-edit-input]").length}`,
  },
  "Table.copyOnClick": {
    why: "a cell clicked: onCellCopy fires only with copyOnClick",
    props: (log) => ({ ...tableBase, onCellCopy: (v: string) => log.push(`copy ${v}`) }),
    act: async (ctx) => {
      // jsdom has no clipboard: a resolved writeText keeps the copy off the textarea fallback.
      if (!navigator.clipboard) Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => {} }, configurable: true, writable: true });
      track(vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined));
      await ctx.click(ctx.q("tbody td"));
      await ctx.advance(50);
    },
    read: logRead,
  },
  "Table.infiniteScroll": {
    why: "more rows to load, the table scrolled to its end: onLoadMore fires only with infiniteScroll",
    props: (log) => ({ ...tableBase, hasMore: true, onLoadMore: () => log.push("load more") }),
    act: scrollAll,
    read: logRead,
  },
  "Table.hasMore": {
    why: "infinite scroll on, the table scrolled to its end: onLoadMore fires only while hasMore",
    props: (log) => ({ ...tableBase, infiniteScroll: true, onLoadMore: () => log.push("load more") }),
    act: scrollAll,
    read: logRead,
  },
};
