import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useMultiSelectDropdown } from "../utils/useMultiSelectDropdown.js";
import type { MultiSelectOption } from "../utils/types.js";

const options: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "date", label: "Date" },
];

function makeKeyEvent(key: string): React.KeyboardEvent {
  return {
    key,
    preventDefault: vi.fn(),
  } as unknown as React.KeyboardEvent;
}

function renderDefault(
  overrides: Partial<Parameters<typeof useMultiSelectDropdown>[0]> = {},
) {
  return renderHook(() =>
    useMultiSelectDropdown({ options, ...overrides }),
  );
}

describe("useMultiSelectDropdown", () => {
  describe("initial state", () => {
    it("has isOpen=false by default", () => {
      const { result } = renderDefault();
      expect(result.current.isOpen).toBe(false);
    });

    it("has focusedIndex=-1 by default", () => {
      const { result } = renderDefault();
      expect(result.current.focusedIndex).toBe(-1);
    });

    it("has currentValue=[] by default", () => {
      const { result } = renderDefault();
      expect(result.current.currentValue).toEqual([]);
    });

    it("has isLoadingOptions=false by default", () => {
      const { result } = renderDefault();
      expect(result.current.isLoadingOptions).toBe(false);
    });

    it("displayOptions equals the options prop by default", () => {
      const { result } = renderDefault();
      expect(result.current.displayOptions).toEqual(options);
    });

    it("selectedOptions is empty when nothing is selected", () => {
      const { result } = renderDefault();
      expect(result.current.selectedOptions).toEqual([]);
    });

    it("shouldRestoreFocusRef.current starts as false", () => {
      const { result } = renderDefault();
      expect(result.current.shouldRestoreFocusRef.current).toBe(false);
    });
  });

  describe("defaultValue initialization", () => {
    it("initialises currentValue from defaultValue", () => {
      const { result } = renderDefault({ defaultValue: ["apple", "banana"] });
      expect(result.current.currentValue).toEqual(["apple", "banana"]);
    });

    it("populates selectedOptions based on defaultValue", () => {
      const { result } = renderDefault({ defaultValue: ["banana"] });
      expect(result.current.selectedOptions).toEqual([
        { value: "banana", label: "Banana" },
      ]);
    });
  });

  describe("handleToggle", () => {
    it("opens the dropdown when closed", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      expect(result.current.isOpen).toBe(true);
    });

    it("closes the dropdown when open", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.handleToggle());
      expect(result.current.isOpen).toBe(false);
    });

    it("opens with no active option", () => {
      // The reset moved into `useMenuNavigation`, which clears the index when
      // the surface closes rather than when it opens. Reached the way a user
      // reaches it — open, highlight, close, reopen — the observable result is
      // the same; only setting an index on a closed menu by hand can tell the
      // two apart, and nothing does that.
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(2));
      act(() => result.current.handleToggle());
      act(() => result.current.handleToggle());
      expect(result.current.isOpen).toBe(true);
      expect(result.current.focusedIndex).toBe(-1);
    });

    it("resets focusedIndex to -1 on close", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(1));
      act(() => result.current.handleToggle());
      expect(result.current.focusedIndex).toBe(-1);
    });
  });

  describe("handleToggle when disabled", () => {
    it("does not open the dropdown when disabled=true", () => {
      const { result } = renderDefault({ disabled: true });
      act(() => result.current.handleToggle());
      expect(result.current.isOpen).toBe(false);
    });
  });

  describe("handleClose", () => {
    it("closes the dropdown", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.handleClose());
      expect(result.current.isOpen).toBe(false);
    });

    it("sets shouldRestoreFocusRef.current to true", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.handleClose());
      expect(result.current.shouldRestoreFocusRef.current).toBe(true);
    });

    it("resets focusedIndex to -1", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(1));
      act(() => result.current.handleClose());
      expect(result.current.focusedIndex).toBe(-1);
    });
  });

  describe("handleOptionToggle", () => {
    it("selects an option", () => {
      const { result } = renderDefault();
      act(() => result.current.handleOptionToggle(options[0]));
      expect(result.current.currentValue).toEqual(["apple"]);
    });

    it("deselects an already-selected option", () => {
      const { result } = renderDefault({ defaultValue: ["apple"] });
      act(() => result.current.handleOptionToggle(options[0]));
      expect(result.current.currentValue).toEqual([]);
    });

    it("calls onValueChange with updated values and selected options on select", () => {
      const onValueChange = vi.fn();
      const { result } = renderDefault({ onValueChange });
      act(() => result.current.handleOptionToggle(options[0]));
      expect(onValueChange).toHaveBeenCalledOnce();
      expect(onValueChange).toHaveBeenCalledWith(
        ["apple"],
        [{ value: "apple", label: "Apple" }],
      );
    });

    it("calls onValueChange with updated values and selected options on deselect", () => {
      const onValueChange = vi.fn();
      const { result } = renderDefault({
        defaultValue: ["apple", "banana"],
        onValueChange,
      });
      act(() => result.current.handleOptionToggle(options[0])); // remove apple
      expect(onValueChange).toHaveBeenCalledWith(
        ["banana"],
        [{ value: "banana", label: "Banana" }],
      );
    });

    it("accumulates multiple selections", () => {
      const { result } = renderDefault();
      act(() => result.current.handleOptionToggle(options[0]));
      act(() => result.current.handleOptionToggle(options[1]));
      expect(result.current.currentValue).toEqual(["apple", "banana"]);
    });
  });

  describe("handleOptionToggle with disabled option", () => {
    it("does not select a disabled option", () => {
      const onValueChange = vi.fn();
      const { result } = renderDefault({ onValueChange });
      act(() => result.current.handleOptionToggle(options[2])); // cherry is disabled
      expect(result.current.currentValue).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("handleRemoveOption", () => {
    it("removes a specific value from current selection", () => {
      const { result } = renderDefault({ defaultValue: ["apple", "banana"] });
      act(() => result.current.handleRemoveOption("apple"));
      expect(result.current.currentValue).toEqual(["banana"]);
    });

    it("calls onValueChange with the remaining values and options", () => {
      const onValueChange = vi.fn();
      const { result } = renderDefault({
        defaultValue: ["apple", "banana"],
        onValueChange,
      });
      act(() => result.current.handleRemoveOption("apple"));
      expect(onValueChange).toHaveBeenCalledWith(
        ["banana"],
        [{ value: "banana", label: "Banana" }],
      );
    });

    it("is a no-op when the value is not in the selection", () => {
      const onValueChange = vi.fn();
      const { result } = renderDefault({
        defaultValue: ["banana"],
        onValueChange,
      });
      act(() => result.current.handleRemoveOption("apple"));
      expect(result.current.currentValue).toEqual(["banana"]);
      // onValueChange is still called but with the same values
      expect(onValueChange).toHaveBeenCalledWith(
        ["banana"],
        [{ value: "banana", label: "Banana" }],
      );
    });
  });

  describe("controlled value", () => {
    it("uses value prop as currentValue", () => {
      const { result } = renderHook(() =>
        useMultiSelectDropdown({ options, value: ["banana"] }),
      );
      expect(result.current.currentValue).toEqual(["banana"]);
    });

    it("selectedOptions reflects the controlled value", () => {
      const { result } = renderHook(() =>
        useMultiSelectDropdown({ options, value: ["apple", "date"] }),
      );
      expect(result.current.selectedOptions).toEqual([
        { value: "apple", label: "Apple" },
        { value: "date", label: "Date" },
      ]);
    });
  });

  describe("controlled open", () => {
    it("uses the open prop as isOpen", () => {
      const { result } = renderHook(() =>
        useMultiSelectDropdown({ options, open: true }),
      );
      expect(result.current.isOpen).toBe(true);
    });

    it("calls onOpenChange when handleToggle is invoked", () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() =>
        useMultiSelectDropdown({ options, open: false, onOpenChange }),
      );
      act(() => result.current.handleToggle());
      expect(onOpenChange).toHaveBeenCalledWith(true);
    });

    it("calls onOpenChange(false) when handleClose is invoked", () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() =>
        useMultiSelectDropdown({ options, open: true, onOpenChange }),
      );
      act(() => result.current.handleClose());
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe("keyboard – ArrowDown", () => {
    it("opens the dropdown when closed", () => {
      const { result } = renderDefault();
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowDown")));
      expect(result.current.isOpen).toBe(true);
    });

    it("focuses the first enabled option when opening via ArrowDown", () => {
      const { result } = renderDefault();
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowDown")));
      expect(result.current.focusedIndex).toBe(0); // apple is enabled
    });

    it("moves focus to next option when already open", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(0));
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowDown")));
      expect(result.current.focusedIndex).toBe(1);
    });

    it("wraps from last option to first enabled option", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(3)); // date (last)
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowDown")));
      expect(result.current.focusedIndex).toBe(0); // wraps to apple
    });

    it("calls preventDefault", () => {
      const { result } = renderDefault();
      const event = makeKeyEvent("ArrowDown");
      act(() => result.current.handleKeyDown(event));
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });

  describe("keyboard – ArrowUp", () => {
    it("moves focus to the previous option", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(1));
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowUp")));
      expect(result.current.focusedIndex).toBe(0);
    });

    it("wraps from first option to last enabled option", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(0));
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowUp")));
      expect(result.current.focusedIndex).toBe(3); // date (last enabled)
    });

    it("opens the dropdown on the last enabled option when closed", () => {
      // Changed with the menu primitive, deliberately. ARIA's combobox pattern
      // opens on ArrowUp and lands on the last option, which is what Dropdown
      // has always done; this component silently ignored the key because its
      // ArrowUp branch was guarded on `isOpen` with no else.
      const { result } = renderDefault();
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowUp")));
      expect(result.current.isOpen).toBe(true);
      expect(result.current.focusedIndex).toBe(3);
    });

    it("calls preventDefault", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      const event = makeKeyEvent("ArrowUp");
      act(() => result.current.handleKeyDown(event));
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });

  describe("keyboard – Home", () => {
    it("focuses the first enabled option", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(3));
      act(() => result.current.handleKeyDown(makeKeyEvent("Home")));
      expect(result.current.focusedIndex).toBe(0);
    });

    it("does nothing when dropdown is closed", () => {
      const { result } = renderDefault();
      act(() => result.current.handleKeyDown(makeKeyEvent("Home")));
      expect(result.current.focusedIndex).toBe(-1);
    });
  });

  describe("keyboard – End", () => {
    it("focuses the last enabled option", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(0));
      act(() => result.current.handleKeyDown(makeKeyEvent("End")));
      expect(result.current.focusedIndex).toBe(3); // date is the last enabled
    });

    it("does nothing when dropdown is closed", () => {
      const { result } = renderDefault();
      act(() => result.current.handleKeyDown(makeKeyEvent("End")));
      expect(result.current.focusedIndex).toBe(-1);
    });
  });

  describe("keyboard – Enter", () => {
    it("selects the focused option when open", () => {
      const onValueChange = vi.fn();
      const { result } = renderDefault({ onValueChange });
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(0));
      act(() => result.current.handleKeyDown(makeKeyEvent("Enter")));
      expect(result.current.currentValue).toEqual(["apple"]);
      expect(onValueChange).toHaveBeenCalledWith(
        ["apple"],
        [{ value: "apple", label: "Apple" }],
      );
    });

    it("deselects if the focused option was already selected", () => {
      const { result } = renderDefault({ defaultValue: ["apple"] });
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(0));
      act(() => result.current.handleKeyDown(makeKeyEvent("Enter")));
      expect(result.current.currentValue).toEqual([]);
    });

    it("opens the dropdown when closed and no option is focused", () => {
      const { result } = renderDefault();
      act(() => result.current.handleKeyDown(makeKeyEvent("Enter")));
      expect(result.current.isOpen).toBe(true);
    });

    it("does nothing when open but focusedIndex is -1", () => {
      const onValueChange = vi.fn();
      const { result } = renderDefault({ onValueChange });
      act(() => result.current.handleToggle()); // open, focusedIndex=-1
      act(() => result.current.handleKeyDown(makeKeyEvent("Enter")));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(result.current.isOpen).toBe(true);
    });

    it("calls preventDefault", () => {
      const { result } = renderDefault();
      const event = makeKeyEvent("Enter");
      act(() => result.current.handleKeyDown(event));
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });

  describe("keyboard – Space", () => {
    it("selects the focused option when open", () => {
      const onValueChange = vi.fn();
      const { result } = renderDefault({ onValueChange });
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(1));
      act(() => result.current.handleKeyDown(makeKeyEvent(" ")));
      expect(result.current.currentValue).toEqual(["banana"]);
    });

    it("opens the dropdown when closed", () => {
      const { result } = renderDefault();
      act(() => result.current.handleKeyDown(makeKeyEvent(" ")));
      expect(result.current.isOpen).toBe(true);
    });

    it("calls preventDefault", () => {
      const { result } = renderDefault();
      const event = makeKeyEvent(" ");
      act(() => result.current.handleKeyDown(event));
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });

  describe("keyboard – Escape", () => {
    it("closes the dropdown when open", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.handleKeyDown(makeKeyEvent("Escape")));
      expect(result.current.isOpen).toBe(false);
    });

    it("sets shouldRestoreFocusRef.current to true on Escape", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.handleKeyDown(makeKeyEvent("Escape")));
      expect(result.current.shouldRestoreFocusRef.current).toBe(true);
    });

    it("calls preventDefault when open", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      const event = makeKeyEvent("Escape");
      act(() => result.current.handleKeyDown(event));
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it("does not call preventDefault when already closed", () => {
      const { result } = renderDefault();
      const event = makeKeyEvent("Escape");
      act(() => result.current.handleKeyDown(event));
      expect(event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe("keyboard when disabled", () => {
    const disabledCases: string[] = [
      "Enter",
      " ",
      "Escape",
      "ArrowDown",
      "ArrowUp",
      "Home",
      "End",
    ];

    disabledCases.forEach((key) => {
      it(`${key} does not change state when disabled=true`, () => {
        const onValueChange = vi.fn();
        const onOpenChange = vi.fn();
        const { result } = renderDefault({
          disabled: true,
          onValueChange,
          onOpenChange,
        });
        act(() => result.current.handleKeyDown(makeKeyEvent(key)));
        expect(result.current.isOpen).toBe(false);
        expect(result.current.focusedIndex).toBe(-1);
        expect(onValueChange).not.toHaveBeenCalled();
      });
    });
  });

  describe("loadOnOpen – loads on toggle", () => {
    it("calls loadOptions when toggling open with loadOnOpen=true", async () => {
      const loadedOpts: MultiSelectOption[] = [
        { value: "mango", label: "Mango" },
      ];
      const loadOptions = vi.fn().mockResolvedValue(loadedOpts);
      const { result } = renderDefault({ loadOnOpen: true, loadOptions });

      await act(async () => {
        result.current.handleToggle();
      });

      expect(loadOptions).toHaveBeenCalledOnce();
    });

    it("sets isLoadingOptions to true while loading", async () => {
      let resolveLoad!: (v: MultiSelectOption[]) => void;
      const loadOptions = vi.fn(
        () =>
          new Promise<MultiSelectOption[]>((res) => {
            resolveLoad = res;
          }),
      );
      const { result } = renderDefault({ loadOnOpen: true, loadOptions });

      act(() => result.current.handleToggle());
      expect(result.current.isLoadingOptions).toBe(true);

      await act(async () => resolveLoad([]));
      expect(result.current.isLoadingOptions).toBe(false);
    });

    it("uses loaded options as displayOptions after load", async () => {
      const loadedOpts: MultiSelectOption[] = [
        { value: "mango", label: "Mango" },
        { value: "papaya", label: "Papaya" },
      ];
      const loadOptions = vi.fn().mockResolvedValue(loadedOpts);
      const { result } = renderDefault({ loadOnOpen: true, loadOptions });

      await act(async () => result.current.handleToggle());

      expect(result.current.displayOptions).toEqual(loadedOpts);
    });
  });

  describe("loadOnOpen – loads on every open", () => {
    // `loadOnOpen` is documented as "calls loadOptions each time the dropdown
    // opens". The hook used to keep the first successful load for good, so a
    // later open neither fetched nor showed a failure, a slow load or an
    // empty result.
    it("calls loadOptions again each time the list opens", async () => {
      const loadedOpts: MultiSelectOption[] = [
        { value: "mango", label: "Mango" },
      ];
      const loadOptions = vi.fn().mockResolvedValue(loadedOpts);
      const { result } = renderDefault({ loadOnOpen: true, loadOptions });

      await act(async () => result.current.handleToggle()); // open: load 1
      await act(async () => result.current.handleToggle()); // close
      await act(async () => result.current.handleToggle()); // open: load 2

      expect(loadOptions).toHaveBeenCalledTimes(2);
    });

    it("does not load again while the list stays open", async () => {
      const loadOptions = vi.fn().mockResolvedValue([{ value: "mango", label: "Mango" }]);
      const { result } = renderDefault({ loadOnOpen: true, loadOptions });

      await act(async () => result.current.handleToggle());
      await act(async () => result.current.setFocusedIndex(0));

      expect(loadOptions).toHaveBeenCalledOnce();
    });

    it("reports a failure on a reopen after a successful load, and closes", async () => {
      const error = new Error("down");
      const loadOptions = vi
        .fn()
        .mockResolvedValueOnce([{ value: "mango", label: "Mango" }])
        .mockRejectedValueOnce(error);
      const onLoadError = vi.fn();
      const { result } = renderDefault({ loadOnOpen: true, loadOptions, onLoadError });

      await act(async () => result.current.handleToggle());
      await act(async () => result.current.handleToggle());
      await act(async () => result.current.handleToggle());

      expect(onLoadError).toHaveBeenCalledWith(error);
      expect(result.current.isOpen).toBe(false);
    });

    it("shows loading again on a reopen, then an empty result rather than the old one", async () => {
      let resolveSecond!: (v: MultiSelectOption[]) => void;
      const loadOptions = vi
        .fn()
        .mockResolvedValueOnce([{ value: "mango", label: "Mango" }])
        .mockImplementationOnce(
          () =>
            new Promise<MultiSelectOption[]>((res) => {
              resolveSecond = res;
            }),
        );
      const { result } = renderDefault({ loadOnOpen: true, loadOptions });

      await act(async () => result.current.handleToggle());
      expect(result.current.displayOptions).toEqual([{ value: "mango", label: "Mango" }]);
      await act(async () => result.current.handleToggle());
      act(() => result.current.handleToggle());
      expect(result.current.isLoadingOptions).toBe(true);

      await act(async () => resolveSecond([]));
      expect(result.current.isLoadingOptions).toBe(false);
      expect(result.current.displayOptions).toEqual([]);
    });

    it("keeps a selected option's chip when a later load leaves it out", async () => {
      const mango = { value: "mango", label: "Mango" };
      const loadOptions = vi.fn().mockResolvedValueOnce([mango]).mockResolvedValueOnce([]);
      const onValueChange = vi.fn();
      const { result } = renderDefault({ loadOnOpen: true, loadOptions, onValueChange });

      await act(async () => result.current.handleToggle());
      act(() => result.current.handleOptionToggle(mango));
      await act(async () => result.current.handleToggle());
      await act(async () => result.current.handleToggle());

      expect(result.current.displayOptions).toEqual([]);
      expect(result.current.selectedOptions).toEqual([mango]);
    });
  });

  describe("onLoadError", () => {
    it("calls onLoadError when loadOptions rejects", async () => {
      const error = new Error("network failure");
      const loadOptions = vi.fn().mockRejectedValue(error);
      const onLoadError = vi.fn();
      const { result } = renderDefault({
        loadOnOpen: true,
        loadOptions,
        onLoadError,
      });

      await act(async () => result.current.handleToggle());

      expect(onLoadError).toHaveBeenCalledWith(error);
    });

    it("resets isLoadingOptions to false after error", async () => {
      const loadOptions = vi.fn().mockRejectedValue(new Error("fail"));
      const { result } = renderDefault({
        loadOnOpen: true,
        loadOptions,
        onLoadError: vi.fn(),
      });

      await act(async () => result.current.handleToggle());

      expect(result.current.isLoadingOptions).toBe(false);
    });
  });

  describe("selectedOptions", () => {
    it("returns the option objects matching currentValue", () => {
      const { result } = renderDefault({ defaultValue: ["apple", "date"] });
      expect(result.current.selectedOptions).toEqual([
        { value: "apple", label: "Apple" },
        { value: "date", label: "Date" },
      ]);
    });

    it("excludes values that are not present in displayOptions", () => {
      const { result } = renderDefault({ defaultValue: ["notexist"] });
      expect(result.current.selectedOptions).toEqual([]);
    });

    it("updates after handleOptionToggle", () => {
      const { result } = renderDefault();
      act(() => result.current.handleOptionToggle(options[1]));
      expect(result.current.selectedOptions).toEqual([
        { value: "banana", label: "Banana" },
      ]);
    });

    it("updates after handleRemoveOption", () => {
      const { result } = renderDefault({ defaultValue: ["apple", "banana"] });
      act(() => result.current.handleRemoveOption("apple"));
      expect(result.current.selectedOptions).toEqual([
        { value: "banana", label: "Banana" },
      ]);
    });
  });

  describe("ArrowDown skips disabled options", () => {
    it("skips the disabled cherry option (index 2) when moving down from banana (index 1)", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(1));
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowDown")));
      // cherry (index 2) is disabled, so should land on date (index 3)
      expect(result.current.focusedIndex).toBe(3);
    });

    it("skips disabled options when focusing first item via ArrowDown from closed", () => {
      const disabledFirstOptions: MultiSelectOption[] = [
        { value: "alpha", label: "Alpha", disabled: true },
        { value: "beta", label: "Beta" },
      ];
      const { result } = renderHook(() =>
        useMultiSelectDropdown({ options: disabledFirstOptions }),
      );
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowDown")));
      expect(result.current.focusedIndex).toBe(1); // beta, since alpha is disabled
    });

    it("ArrowUp skips the disabled cherry option when moving up from date (index 3)", () => {
      const { result } = renderDefault();
      act(() => result.current.handleToggle());
      act(() => result.current.setFocusedIndex(3));
      act(() => result.current.handleKeyDown(makeKeyEvent("ArrowUp")));
      // cherry (index 2) is disabled, so should land on banana (index 1)
      expect(result.current.focusedIndex).toBe(1);
    });
  });

  describe("defaultOpen", () => {
    it("starts open when defaultOpen=true", () => {
      const { result } = renderDefault({ defaultOpen: true });
      expect(result.current.isOpen).toBe(true);
    });
  });

  describe("displayOptions fallback", () => {
    it("uses options prop when loadOptions is set but no options have loaded yet", () => {
      const loadOptions = vi.fn(
        () =>
          new Promise<MultiSelectOption[]>(() => {
            // never resolves during test
          }),
      );
      const { result } = renderDefault({ loadOnOpen: true, loadOptions });
      // Before toggling open, loadedOptions is empty → should use options prop
      expect(result.current.displayOptions).toEqual(options);
    });

    it("falls back to options prop when loadOptions is not provided", () => {
      const { result } = renderDefault();
      expect(result.current.displayOptions).toEqual(options);
    });
  });

  describe("setFocusedIndex", () => {
    it("updates the focused index directly", () => {
      const { result } = renderDefault();
      act(() => result.current.setFocusedIndex(2));
      expect(result.current.focusedIndex).toBe(2);
    });
  });
});
