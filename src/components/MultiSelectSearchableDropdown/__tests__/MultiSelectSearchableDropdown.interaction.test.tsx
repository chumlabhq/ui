import { beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { flushSync } from "react-dom";
import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MultiSelectSearchableDropdown } from "../index.js";
import type { MultiSelectOption } from "../utils/types.js";
import { setReducedMotion } from "../../../test/matchMedia.js";

beforeEach(() => setReducedMotion(false));

const FRUITS: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
  { value: "honeydew", label: "Honeydew" },
];

const searchField = () => screen.getByRole("textbox", { name: "Search options" });

describe("MultiSelectSearchableDropdown highlight after filtering", () => {
  it("drops a highlight the filter removed: no dangling activedescendant, and Enter does not throw", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{End}");
    expect(searchField()).toHaveAttribute("aria-activedescendant", expect.stringMatching(/-option-7$/));

    await user.type(searchField(), "an");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    const active = searchField().getAttribute("aria-activedescendant");
    expect(active === null || document.getElementById(active) !== null).toBe(true);

    await user.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["banana"], [{ value: "banana", label: "Banana" }]);
  });
});

describe("MultiSelectSearchableDropdown async selections", () => {
  it("keeps a selected search result's chip after the results are cleared", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const searchOptions = vi.fn(async (query: string) =>
      [{ value: "jp", label: "Japan" }, { value: "de", label: "Germany" }].filter((o) => o.label.toLowerCase().includes(query)),
    );
    render(
      <MultiSelectSearchableDropdown aria-label="Countries" searchOptions={searchOptions} searchDebounce={0} onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.type(searchField(), "jap");
    await user.click(await screen.findByRole("option", { name: "Japan" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["jp"], [{ value: "jp", label: "Japan" }]);

    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Remove Japan" })).toBeInTheDocument();

    // A second pick from a different result list keeps the first one too.
    await user.click(screen.getByRole("combobox"));
    await user.type(searchField(), "ger");
    await user.click(await screen.findByRole("option", { name: "Germany" }));
    expect(onValueChange).toHaveBeenLastCalledWith(
      ["jp", "de"],
      expect.arrayContaining([{ value: "jp", label: "Japan" }, { value: "de", label: "Germany" }]),
    );
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Remove Japan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Germany" })).toBeInTheDocument();
  });

  it("does not say there are no results before anything is typed", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelectSearchableDropdown aria-label="Countries" searchOptions={async () => []} searchDebounce={0} emptyContent="Nothing found" />,
    );
    await user.click(screen.getByRole("combobox"));
    expect(screen.queryByText("Nothing found")).toBeNull();
    await user.type(searchField(), "zz");
    expect(await screen.findByText("Nothing found")).toBeInTheDocument();
  });

  it("shows a failed load's errorMessage in the popup instead of the empty message", async () => {
    const user = userEvent.setup();
    const Harness = () => {
      const [failure, setFailure] = useState<string | null>(null);
      return (
        <MultiSelectSearchableDropdown
          aria-label="Skills"
          searchOptions={async () => {
            throw new Error("down");
          }}
          searchDebounce={0}
          onLoadError={() => setFailure("Couldn't search")}
          error={failure !== null}
          errorMessage={failure}
          emptyContent="No skills match."
        />
      );
    };
    render(<Harness />);
    await user.click(screen.getByRole("combobox"));
    await user.type(searchField(), "s");
    const popup = document.querySelector("[data-dropdown-id]") as HTMLElement;
    await waitFor(() => expect(popup).toHaveTextContent("Couldn't search"));
    expect(popup).not.toHaveTextContent("No skills match.");
  });

  it("still shows emptyContent for a filter that matches nothing while an unrelated error is set", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} error errorMessage="Pick one" emptyContent="No fruit" />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.type(searchField(), "zzz");
    const popup = document.querySelector("[data-dropdown-id]") as HTMLElement;
    expect(popup).toHaveTextContent("No fruit");
    expect(popup).not.toHaveTextContent("Pick one");
  });
});

describe("MultiSelectSearchableDropdown keys pressed outside an open instance", () => {
  it("does not take focus for an Escape pressed elsewhere on the page", () => {
    render(
      <>
        <button>Before</button>
        <MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} defaultOpen />
        <button>After</button>
      </>,
    );
    const before = screen.getByRole("button", { name: "Before" });
    before.focus();
    const focusSpy = vi.spyOn(screen.getByRole("combobox"), "focus");
    fireEvent.keyDown(before, { key: "Escape" });
    expect(before).toHaveFocus();
    expect(focusSpy).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
  });

  it("still closes and moves on from the trigger for a Tab pressed in its own search field", async () => {
    const user = userEvent.setup();
    render(
      <>
        <MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} />
        <button>After</button>
      </>,
    );
    await user.click(screen.getByRole("combobox"));
    expect(searchField()).toHaveFocus();
    await user.keyboard("{Tab}");
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
    // Where Tab lands after that is the browser's (checked in Chromium: the
    // element after the trigger); jsdom's user-event computes it from the
    // element the key was pressed in.
    expect(screen.queryByRole("textbox", { name: "Search options" })).toBeNull();
  });
});

describe("MultiSelectSearchableDropdown onKeyDown while open", () => {
  it("receives keys pressed in the search field", async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} onKeyDown={onKeyDown} />);
    await user.click(screen.getByRole("combobox"));
    onKeyDown.mockClear();
    await user.keyboard("{ArrowDown}b");
    expect(onKeyDown.mock.calls.map(([event]) => event.key)).toEqual(["ArrowDown", "b"]);
  });
});

describe("MultiSelectSearchableDropdown focus and blur for the field as a whole", () => {
  it("does not blur when the menu opens, and blurs once when focus leaves", async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    render(
      <>
        <MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} onFocus={onFocus} onBlur={onBlur} />
        <button>Outside</button>
      </>,
    );
    await user.click(screen.getByRole("combobox"));
    expect(searchField()).toHaveFocus();
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).not.toHaveBeenCalled();

    await user.click(screen.getByRole("option", { name: "Apple" }));
    expect(onBlur).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it("blurs when focus goes nowhere and does not come back", async () => {
    const onBlur = vi.fn();
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} onBlur={onBlur} />);
    const trigger = screen.getByRole("combobox");
    trigger.focus();
    act(() => trigger.blur());
    await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(1));
  });
});

describe("MultiSelectSearchableDropdown forced side", () => {
  it("caps the popup to the room on the forced side", async () => {
    const user = userEvent.setup();
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} dropdownSide="top" forceDropdownSide />);
    await user.click(screen.getByRole("combobox"));
    const popup = document.querySelector("[data-dropdown-id]") as HTMLElement;
    expect(popup.style.maxHeight).not.toBe("");
    expect(popup.className.split(" ")).toEqual(expect.arrayContaining(["flex", "flex-col"]));
    expect(screen.getByRole("listbox").className.split(" ")).toContain("min-h-0");
  });

  const rectAt = (top: number, bottom: number) =>
    ({ top, bottom, left: 0, right: 200, width: 200, height: bottom - top, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

  it("scrolls the page to make room when the forced side has almost none", async () => {
    const user = userEvent.setup();
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    try {
      render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} forceDropdownSide />);
      const trigger = screen.getByRole("combobox");
      const bottom = window.innerHeight - 8;
      vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue(rectAt(bottom - 42, bottom));
      await user.click(trigger);
      expect(scrollBy).toHaveBeenCalledTimes(1);
      const { top } = scrollBy.mock.calls[0][0] as ScrollToOptions;
      // 160px of room wanted below, 4px gap, 8px there now.
      expect(top).toBe(156);
    } finally {
      scrollBy.mockRestore();
    }
  });

  it("scrolls up for a forced top side and leaves a roomy side alone", async () => {
    const user = userEvent.setup();
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    try {
      render(
        <>
          <MultiSelectSearchableDropdown aria-label="Top" options={FRUITS} dropdownSide="top" forceDropdownSide />
          <MultiSelectSearchableDropdown aria-label="Roomy" options={FRUITS} forceDropdownSide />
        </>,
      );
      const [topTrigger, roomyTrigger] = screen.getAllByRole("combobox");
      vi.spyOn(topTrigger, "getBoundingClientRect").mockReturnValue(rectAt(20, 62));
      vi.spyOn(roomyTrigger, "getBoundingClientRect").mockReturnValue(rectAt(100, 142));
      await user.click(roomyTrigger);
      expect(scrollBy).not.toHaveBeenCalled();
      await user.keyboard("{Escape}");
      await user.click(topTrigger);
      expect(scrollBy).toHaveBeenCalledTimes(1);
      expect((scrollBy.mock.calls[0][0] as ScrollToOptions).top).toBe(-144);
    } finally {
      scrollBy.mockRestore();
    }
  });

  it("counts the page's scroll-padding as covered, so a forced top popup clears a fixed header", async () => {
    const user = userEvent.setup();
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    document.documentElement.style.scrollPaddingTop = "64px";
    try {
      render(<MultiSelectSearchableDropdown aria-label="Top" options={FRUITS} dropdownSide="top" forceDropdownSide />);
      const trigger = screen.getByRole("combobox");
      vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue(rectAt(120, 162));
      await user.click(trigger);
      expect(scrollBy).toHaveBeenCalledTimes(1);
      // 160px wanted below a 64px header, 4px gap, 120px to the viewport top.
      expect((scrollBy.mock.calls[0][0] as ScrollToOptions).top).toBe(-108);
    } finally {
      document.documentElement.style.scrollPaddingTop = "";
      scrollBy.mockRestore();
    }
  });
});

describe("MultiSelectSearchableDropdown presentation", () => {
  it("highlights a row only through data-highlighted, so pointer and keys never show two", async () => {
    const user = userEvent.setup();
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} />);
    await user.click(screen.getByRole("combobox"));
    const classes = screen.getAllByRole("option")[0].className.split(" ");
    expect(classes).toContain("data-[highlighted]:bg-cl-bg-hover");
    expect(classes).not.toContain("hover:bg-cl-bg-hover");
  });

  it("lays out the loading and empty lines by their own text direction", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} loading loadingContent="Searching countries..." />,
    );
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByText("Searching countries...").className.split(" ")).toContain("[unicode-bidi:plaintext]");
    rerender(<MultiSelectSearchableDropdown aria-label="Fruits" options={[]} emptyContent="Nothing here..." />);
    expect(screen.getByText("Nothing here...").className.split(" ")).toContain("[unicode-bidi:plaintext]");
  });

  it("lays out the placeholder by its own text direction", () => {
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} placeholder="Select fruits..." />);
    expect(screen.getByText("Select fruits...").className.split(" ")).toContain("[unicode-bidi:plaintext]");
  });

  it("isolates the label and description text so their punctuation stays at the end in a right-to-left page", () => {
    // A <bdi>, as DatePicker and InternationalPhoneInput do, not `plaintext` on
    // the block: that would also move an English line to the far edge of an
    // RTL field. Without it `Pick one or more.` read `.Pick one or more`.
    render(<MultiSelectSearchableDropdown options={FRUITS} label="Fruits?" description="Pick one or more." />);
    expect(screen.getByText("Fruits?").tagName).toBe("BDI");
    expect(screen.getByText("Pick one or more.").tagName).toBe("BDI");
  });

  it("lays out the error and success message by its own text direction, on the field's side", () => {
    // The live region holds the text itself, so no <bdi>: plaintext, with
    // match-parent (both spellings) keeping an English line on the RTL side.
    const { rerender } = render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} error errorMessage="Pick at least one." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Pick at least one.");
    for (const c of ["[unicode-bidi:plaintext]", "[text-align:match-parent]", "[text-align:-webkit-match-parent]"]) {
      expect(alert.className.split(" ")).toContain(c);
    }
    rerender(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} success successMessage="Looks good." />);
    const status = screen.getByText("Looks good.");
    expect(status).toHaveAttribute("data-valid");
    expect(status.className.split(" ")).toContain("[unicode-bidi:plaintext]");
    expect(status.className.split(" ")).toContain("[text-align:-webkit-match-parent]");
  });

  it("keeps typed search text beside the search icon in a right-to-left layout, as its placeholder is", async () => {
    const user = userEvent.setup();
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} />);
    await user.click(screen.getByRole("combobox"));
    // On the input, not only its placeholder: the first Latin keystroke moved
    // the text from beside the icon to the far edge.
    expect(searchField().className.split(" ")).toContain("rtl:text-right");
  });
});

describe("MultiSelectSearchableDropdown final pass", () => {
  it("passes Escape and Tab from the search field to onKeyDown, without keepMounted, and still closes", async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    // A browser runs a microtask checkpoint between a user event's listeners,
    // and React commits a discrete update there: a dismissal from a document
    // listener unmounted the search field before React dispatched the key.
    // Script-dispatched events have no checkpoint, so one is made here, in a
    // listener that runs after the component's own.
    const checkpoint = () => flushSync(() => {});
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} onKeyDown={onKeyDown} />);
    const trigger = screen.getByRole("combobox");
    await user.click(trigger);
    await waitFor(() => expect(searchField()).toHaveFocus());
    document.addEventListener("keydown", checkpoint, true);
    onTestFinished(() => document.removeEventListener("keydown", checkpoint, true));
    await user.keyboard("a{Escape}");
    expect(onKeyDown.mock.calls.map(([e]) => e.key)).toEqual(["a", "Escape"]);
    expect(screen.queryByRole("listbox")).toBeNull();
    await waitFor(() => expect(trigger).toHaveFocus());

    onKeyDown.mockClear();
    document.removeEventListener("keydown", checkpoint, true);
    await user.click(trigger);
    await waitFor(() => expect(searchField()).toHaveFocus());
    document.addEventListener("keydown", checkpoint, true);
    await user.keyboard("{Tab}");
    expect(onKeyDown.mock.calls.map(([e]) => e.key)).toEqual(["Tab"]);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("focuses the trigger on a mouse press without asking for the keyboard focus ring", async () => {
    const user = userEvent.setup();
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    try {
      render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} showSearch={false} />);
      const trigger = screen.getByRole("combobox");
      await user.click(trigger);
      expect(trigger).toHaveFocus();
      const call = focus.mock.calls.find((_, i) => focus.mock.contexts[i] === trigger);
      expect(call?.[0]).toEqual(expect.objectContaining({ focusVisible: false }));
    } finally {
      focus.mockRestore();
    }
  });

  it("caps an unforced popup that fits on neither side to the roomier one", async () => {
    const user = userEvent.setup();
    const real = Element.prototype.getBoundingClientRect;
    const mid = Math.round(window.innerHeight / 2);
    const spy = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      if (this.getAttribute("role") === "combobox") {
        return { top: mid - 21, bottom: mid + 21, left: 0, right: 200, width: 200, height: 42, x: 0, y: mid - 21, toJSON: () => ({}) } as DOMRect;
      }
      if (this.hasAttribute("data-dropdown-id")) {
        const height = window.innerHeight;
        return { top: 0, bottom: height, left: 0, right: 200, width: 200, height, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
      }
      return real.call(this);
    });
    try {
      render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} dropdownSide="top" />);
      await user.click(screen.getByRole("combobox"));
      const popup = document.querySelector("[data-dropdown-id]") as HTMLElement;
      await waitFor(() => expect(popup.style.maxHeight).not.toBe(""));
      // Room above: mid - 21 - 4 gap - 8 margin. Below: the same less one px
      // when innerHeight is odd; either way the popup fits inside it.
      expect(parseFloat(popup.style.maxHeight)).toBeLessThanOrEqual(mid - 21 - 4 - 8 + 1);
    } finally {
      spy.mockRestore();
    }
  });

  it("keeps the overflow count left to right and titles each chip with its full label", () => {
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} defaultValue={["apple", "banana", "cherry"]} maxVisible={2} />);
    expect(screen.getByText("+1")).toHaveAttribute("dir", "ltr");
    expect(screen.getByText("Apple")).toHaveAttribute("title", "Apple");
  });
});

describe("MultiSelectSearchableDropdown clear button", () => {
  it("lays the clear button over the trigger and keeps the chips clear of it", () => {
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} defaultValue={["apple"]} clearable />);
    const clear = screen.getByRole("button", { name: "Clear all selections" });
    expect(clear.className.split(" ")).toEqual(expect.arrayContaining(["absolute", "end-8", "top-1/2"]));
    const chipRow = screen.getByRole("button", { name: "Remove Apple" }).closest("span")!.parentElement!;
    expect(chipRow.className.split(" ")).toContain("pe-8");
  });
});

describe("MultiSelectSearchableDropdown clear button under unstyled", () => {
  it("keeps the vertical centring, not just top-1/2", () => {
    render(
      <MultiSelectSearchableDropdown
        aria-label="Fruits"
        options={FRUITS}
        defaultValue={["apple"]}
        clearable
        unstyled
      />,
    );
    const clear = screen.getByRole("button", { name: "Clear all selections" });
    expect(clear).toHaveClass("absolute", "top-1/2", "-translate-y-1/2");
  });
});

describe("MultiSelectSearchableDropdown lockScroll inside the popup", () => {
  const wheelOn = (el: Element, deltaY: number) => {
    const event = new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const makeScroller = (el: HTMLElement, scrollTop: number) => {
    el.style.overflowY = "auto";
    Object.defineProperty(el, "scrollHeight", { configurable: true, value: 300 });
    Object.defineProperty(el, "clientHeight", { configurable: true, value: 100 });
    el.scrollTop = scrollTop;
  };

  it("lets a wheel scroll the list, and stops it chaining to the page at the list's end", async () => {
    const user = userEvent.setup();
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} lockScroll />);
    await user.click(screen.getByRole("combobox"));
    const list = screen.getByRole("listbox");
    const option = screen.getAllByRole("option")[0]!;

    makeScroller(list, 100);
    expect(wheelOn(option, 40)).toBe(false);
    expect(wheelOn(option, -40)).toBe(false);

    makeScroller(list, 200);
    expect(wheelOn(option, 40)).toBe(true);
    expect(wheelOn(option, -40)).toBe(false);

    makeScroller(list, 0);
    expect(wheelOn(option, -40)).toBe(true);
  });

  it("stops a wheel over the search row, which has nothing to scroll", async () => {
    const user = userEvent.setup();
    render(<MultiSelectSearchableDropdown aria-label="Fruits" options={FRUITS} lockScroll />);
    await user.click(screen.getByRole("combobox"));
    expect(wheelOn(searchField(), 40)).toBe(true);
  });
});
