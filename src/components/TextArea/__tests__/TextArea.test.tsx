import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FormEvent } from "react";
import { TextArea, TextAreaLabel } from "../index.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

describe("TextArea", () => {
  describe("Rendering", () => {
    it("renders basic textarea with placeholder", () => {
      render(<TextArea aria-label="test" placeholder="Enter text" />);
      expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument();
    });

    it("renders with label", () => {
      render(<TextArea label="Message" />);
      expect(screen.getByText("Message")).toBeInTheDocument();
    });

    it("renders required indicator when required", () => {
      render(<TextArea label="Message" required />);
      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("associates label with textarea via htmlFor", () => {
      render(<TextArea label="Message" id="msg" />);
      expect(screen.getByText("Message")).toHaveAttribute("for", "msg");
    });

    it("generates id when not provided", () => {
      render(<TextArea label="Message" />);
      const textarea = screen.getByRole("textbox");
      expect(textarea).toHaveAttribute("id");
      expect(textarea.id).toBeTruthy();
    });

    it("applies fullWidth class when fullWidth=true", () => {
      render(<TextArea aria-label="test" fullWidth className="test-container" />);
      expect(document.querySelector(".test-container")).toHaveClass("w-full");
    });

    it("renders with default 4 rows", () => {
      render(<TextArea aria-label="test" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("rows", "4");
    });

    it("renders with custom rows", () => {
      render(<TextArea aria-label="test" rows={8} />);
      expect(screen.getByRole("textbox")).toHaveAttribute("rows", "8");
    });

    it("sets data-slot=textarea on the textarea element", () => {
      render(<TextArea label="Message" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("data-slot", "textarea");
    });
  });

  describe("Controlled TextArea", () => {
    it("accepts value prop", () => {
      render(<TextArea aria-label="test" value="test value" onChange={() => {}} />);
      expect(screen.getByRole("textbox")).toHaveValue("test value");
    });

    it("calls onChange when user types", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<TextArea aria-label="test" value="" onChange={onChange} />);
      await user.type(screen.getByRole("textbox"), "hello");
      expect(onChange).toHaveBeenCalled();
    });
  });

  describe("Uncontrolled TextArea", () => {
    it("renders with defaultValue", () => {
      render(<TextArea aria-label="test" defaultValue="initial" />);
      expect(screen.getByRole("textbox")).toHaveValue("initial");
    });

    it("allows typing in uncontrolled mode", async () => {
      const user = userEvent.setup();
      render(<TextArea aria-label="test" />);
      await user.type(screen.getByRole("textbox"), "hello");
      expect(screen.getByRole("textbox")).toHaveValue("hello");
    });
  });

  describe("Disabled State", () => {
    it("disables textarea when disabled=true", () => {
      render(<TextArea aria-label="test" disabled />);
      expect(screen.getByRole("textbox")).toBeDisabled();
    });

    it("disables textarea when loading=true", () => {
      render(<TextArea aria-label="test" loading />);
      expect(screen.getByRole("textbox")).toBeDisabled();
    });

    it("sets data-disabled attribute when disabled", () => {
      render(<TextArea aria-label="test" disabled className="test-container" />);
      expect(document.querySelector(".test-container")).toHaveAttribute("data-disabled", "true");
    });

    // The loader is the only busy cue: dimming the whole root drew its arc
    // at half strength, 2.1-2.5:1 against the field.
    it("dims the field's content while loading, but not the loader", () => {
      render(<TextArea aria-label="test" loading className="test-container" />);
      const root = document.querySelector(".test-container")!;
      const tokens = (root.getAttribute("class") ?? "").split(/\s+/);
      expect(tokens).not.toContain("data-[loading]:opacity-50");
      expect(tokens).toContain("data-[loading]:[&_[data-slot=wrapper]>:not(:last-child)]:opacity-50");
      const wrapper = root.querySelector('[data-slot="wrapper"]')!;
      expect(wrapper.lastElementChild?.tagName).not.toBe("TEXTAREA");
    });

    it("sets data-loading attribute when loading", () => {
      render(<TextArea aria-label="test" loading className="test-container" />);
      expect(document.querySelector(".test-container")).toHaveAttribute("data-loading", "true");
    });
  });

  describe("Error State", () => {
    it("sets aria-invalid when error=true", () => {
      render(<TextArea aria-label="test" error />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    });

    it("renders error message when error and errorMessage provided", () => {
      render(<TextArea aria-label="test" error errorMessage="Too short" />);
      expect(screen.getByRole("alert")).toHaveTextContent("Too short");
    });

    it("renders no error message when error=false: its alert region is present and empty", () => {
      render(<TextArea aria-label="test" error={false} errorMessage="Too short" />);
      // The region is there before any error (S6, run H), so the message is announced when it arrives.
      expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    });

    it("sets aria-describedby to error element", () => {
      render(<TextArea id="test-ta" label="Message" error errorMessage="Required" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby", "test-ta-error");
    });

    it("includes error id in aria-describedby when error and errorMessage provided", () => {
      render(<TextArea id="test-ta" label="Message" error errorMessage="Required" />);
      expect(screen.getByRole("textbox").getAttribute("aria-describedby")).toContain("test-ta-error");
    });

    it("sets data-error attribute when error=true", () => {
      render(<TextArea aria-label="test" error className="test-container" />);
      expect(document.querySelector(".test-container")).toHaveAttribute("data-error", "true");
    });
  });

  describe("Success State", () => {
    it("renders success message when success and successMessage provided", () => {
      render(<TextArea aria-label="test" success successMessage="Looks good!" />);
      expect(screen.getByRole("status")).toHaveTextContent("Looks good!");
    });

    it("does not render success message when success=false", () => {
      render(<TextArea aria-label="test" success={false} successMessage="Looks good!" />);
      expect(screen.queryByText("Looks good!")).not.toBeInTheDocument();
    });

    it("error takes precedence over success", () => {
      render(<TextArea aria-label="test" error errorMessage="Error" success successMessage="Success" />);
      expect(screen.getByRole("alert")).toHaveTextContent("Error");
      expect(screen.queryByText("Success")).not.toBeInTheDocument();
    });

    it("sets data-valid on container only when no error", () => {
      render(<TextArea aria-label="test" success className="test-container" />);
      expect(document.querySelector(".test-container")).toHaveAttribute("data-valid", "true");
    });

    it("does NOT set data-valid when error is also true", () => {
      render(<TextArea aria-label="test" success error className="test-container" />);
      expect(document.querySelector(".test-container")).not.toHaveAttribute("data-valid");
    });

    it("applies classes.success to success message", () => {
      render(<TextArea aria-label="test" success successMessage="Good" classes={{ message: "custom-success" }} />);
      expect(document.querySelector(".custom-success")).toBeInTheDocument();
    });
  });

  describe("Description / Helper Text", () => {
    it("renders description when provided", () => {
      render(<TextArea label="Bio" description="Tell us about yourself" />);
      expect(screen.getByText("Tell us about yourself")).toBeInTheDocument();
    });

    it("links description via aria-describedby", () => {
      render(<TextArea id="test-ta" label="Bio" description="Helper text" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby", "test-ta-description");
    });

    it("concatenates description and error into aria-describedby", () => {
      render(<TextArea id="test-ta" label="Bio" description="Helper" error errorMessage="Required" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby", "test-ta-description test-ta-error");
    });

    it("applies classes.description", () => {
      render(<TextArea label="Bio" description="Help" classes={{ description: "custom-desc" }} />);
      expect(document.querySelector(".custom-desc")).toBeInTheDocument();
    });
  });

  describe("Clearable", () => {
    it("shows clear button when clearable and has value", () => {
      render(<TextArea aria-label="test" clearable value="test" onChange={() => {}} />);
      expect(screen.getByRole("button", { name: "Clear textarea" })).toBeInTheDocument();
    });

    it("does not show clear button when value is empty", () => {
      render(<TextArea aria-label="test" clearable value="" onChange={() => {}} />);
      expect(screen.queryByRole("button", { name: "Clear textarea" })).not.toBeInTheDocument();
    });

    it("does not show clear button when disabled", () => {
      render(<TextArea aria-label="test" clearable value="test" disabled onChange={() => {}} />);
      expect(screen.queryByRole("button", { name: "Clear textarea" })).not.toBeInTheDocument();
    });

    it("does not show clear button when readOnly", () => {
      render(<TextArea aria-label="test" clearable value="test" readOnly onChange={() => {}} />);
      expect(screen.queryByRole("button", { name: "Clear textarea" })).not.toBeInTheDocument();
    });

    it("calls onClear when clear button clicked", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(<TextArea aria-label="test" clearable value="test" onChange={() => {}} onClear={onClear} />);
      await user.click(screen.getByRole("button", { name: "Clear textarea" }));
      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("fires onChange exactly once when clear clicked without onClear", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<TextArea aria-label="test" name="msg" clearable value="test" onChange={onChange} />);
      await user.click(screen.getByRole("button", { name: "Clear textarea" }));
      expect(onChange).toHaveBeenCalledTimes(1);
      const event = onChange.mock.calls[0][0];
      expect(event.target).toBeInstanceOf(HTMLTextAreaElement);
      expect(event.target.value).toBe("");
      expect(event.target.name).toBe("msg");
    });
  });

  describe("Clear: focus and value tracking", () => {
    it("returns focus to the textarea after the clear button empties it", async () => {
      const user = userEvent.setup();
      render(<TextArea aria-label="test" clearable defaultValue="hello" />);
      await user.click(screen.getByRole("button", { name: "Clear textarea" }));
      // The button unmounts with the value; without this focus fell to <body>.
      expect(document.activeElement).toBe(screen.getByRole("textbox"));
    });

    it("returns focus when the clear button is pressed from the keyboard", async () => {
      const user = userEvent.setup();
      render(<TextArea aria-label="test" clearable defaultValue="hello" />);
      screen.getByRole("button", { name: "Clear textarea" }).focus();
      await user.keyboard("{Enter}");
      expect(document.activeElement).toBe(screen.getByRole("textbox"));
    });

    it("raises a change when the same text comes back after a clear", async () => {
      // A paste or autofill sets the whole value at once, past React's value
      // tracker. If the clear wrote past it too, the tracker still held
      // "hello" and the same text arriving again raised nothing.
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<TextArea aria-label="test" clearable defaultValue="hello" onValueChange={onValueChange} />);
      await user.click(screen.getByRole("button", { name: "Clear textarea" }));
      onValueChange.mockClear();
      fireEvent.change(screen.getByRole("textbox"), { target: { value: "hello" } });
      expect(onValueChange).toHaveBeenCalledWith("hello");
      expect(screen.getByRole("button", { name: "Clear textarea" })).toBeInTheDocument();
    });
  });

  describe("Adornment layout", () => {
    const controlOf = () => screen.getByRole("textbox").parentElement as HTMLElement;

    it("takes trailing adornments out of flow so the textarea keeps the corner", () => {
      render(<TextArea aria-label="test" clearable defaultValue="x" />);
      const cls = controlOf().className;
      expect(cls).toContain("relative");
      expect(cls).toContain("[&>textarea~*]:absolute");
      // the grip: no end padding on the control, the textarea reserves the slot
      expect(cls).toContain("[&:has(>textarea)]:pe-0");
      expect(screen.getByRole("textbox").className).toContain("[&:nth-last-child(2)]:pe-9.5");
    });

    it("reserves and offsets a third trailing slot at every size", () => {
      // Three trailing siblings put the textarea at :nth-last-child(4). With
      // rules for one and two only, it lost its end padding and the two
      // non-last siblings shared the second slot, one on top of the other.
      const third = {
        sm: ["[&:nth-last-child(4)]:pe-[88px]", "[&>textarea~*:not(:last-child):nth-last-child(3)]:end-[60px]"],
        md: ["[&:nth-last-child(4)]:pe-[90px]", "[&>textarea~*:not(:last-child):nth-last-child(3)]:end-[62px]"],
        lg: ["[&:nth-last-child(4)]:pe-[98px]", "[&>textarea~*:not(:last-child):nth-last-child(3)]:end-[68px]"],
      } as const;
      for (const [size, [pad, offset]] of Object.entries(third)) {
        const { unmount } = render(
          <TextArea aria-label="test" size={size as keyof typeof third} clearable endIcon={<span>E</span>} defaultValue="x" />,
        );
        expect(screen.getByRole("textbox").className).toContain(pad);
        expect(controlOf().className).toContain(offset);
        unmount();
      }
    });

    it("gives adornment buttons a 24px target and a focus ring", () => {
      render(<TextArea aria-label="test" clearable defaultValue="x" />);
      const cls = controlOf().className;
      expect(cls).toContain("[&>button]:min-w-6");
      expect(cls).toContain("[&>button]:min-h-6");
      expect(cls).toContain("[&>button]:focus-visible:ring-2");
    });

    it("centres adornments on the first line of the size in use", () => {
      const { rerender } = render(<TextArea aria-label="test" size="sm" clearable defaultValue="x" />);
      expect(controlOf().className).toContain("[&>textarea~*]:top-3.5");
      rerender(<TextArea aria-label="test" size="lg" clearable defaultValue="x" />);
      expect(controlOf().className).toContain("[&>textarea~*]:top-6.5");
      expect(controlOf().className).not.toContain("[&>textarea~*]:top-3.5");
    });

    it("leaves adornment placement out of unstyled", () => {
      render(<TextArea aria-label="test" unstyled clearable defaultValue="x" />);
      expect(controlOf().className).not.toContain("[&>textarea~*]:absolute");
    });

    it("drops the resize grip while disabled or loading", () => {
      render(<TextArea aria-label="test" loading />);
      expect(screen.getByRole("textbox").className).toContain("disabled:resize-none");
    });
  });

  describe("autoResize cap", () => {
    it("scrolls inside once the content passes a CSS max-height", () => {
      const scroll = vi
        .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
        .mockReturnValue(500);
      const real = window.getComputedStyle;
      const styles = vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
        const cs = real(el, pseudo);
        return el instanceof HTMLTextAreaElement
          ? ({ ...cs, maxHeight: "240px" } as CSSStyleDeclaration)
          : cs;
      });
      try {
        render(<TextArea aria-label="test" autoResize defaultValue="long" />);
        const ta = screen.getByRole("textbox");
        expect(ta.style.height).toBe("500px");
        expect(ta.style.overflowY).toBe("auto");
      } finally {
        scroll.mockRestore();
        styles.mockRestore();
      }
    });

    it("keeps the overflow hidden under the cap or with no cap", () => {
      const scroll = vi
        .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
        .mockReturnValue(80);
      try {
        render(<TextArea aria-label="test" autoResize defaultValue="short" />);
        expect(screen.getByRole("textbox").style.overflowY).toBe("hidden");
      } finally {
        scroll.mockRestore();
      }
    });
  });

  describe("autoResize follows the width", () => {
    type Entry = { cb: () => void; targets: Element[]; disconnected: boolean };
    const observers: Entry[] = [];
    const Original = globalThis.ResizeObserver;
    beforeEach(() => {
      observers.length = 0;
      globalThis.ResizeObserver = class {
        private entry: Entry;
        constructor(cb: () => void) {
          this.entry = { cb, targets: [], disconnected: false };
          observers.push(this.entry);
        }
        observe(el: Element) { this.entry.targets.push(el); }
        unobserve() {}
        disconnect() { this.entry.disconnected = true; }
      } as unknown as typeof ResizeObserver;
    });
    afterEach(() => { globalThis.ResizeObserver = Original; });

    // Frames run only when the test says so, so a write inside the observer
    // callback (the loop error) is told apart from one a frame later.
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 1;
    const flushFrames = () => {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((cb) => cb(0));
    };
    beforeEach(() => {
      frames.clear();
      vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
        const id = nextFrame++;
        frames.set(id, cb);
        return id;
      });
      vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
        frames.delete(id);
      });
    });
    afterEach(() => {
      vi.mocked(window.requestAnimationFrame).mockRestore();
      vi.mocked(window.cancelAnimationFrame).mockRestore();
    });

    it("re-measures when the field gets narrower, not only on a keystroke", () => {
      let scrollHeight = 80;
      let clientWidth = 432;
      const sh = vi
        .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
        .mockImplementation(() => scrollHeight);
      const cw = vi
        .spyOn(HTMLTextAreaElement.prototype, "clientWidth", "get")
        .mockImplementation(() => clientWidth);
      try {
        render(<TextArea aria-label="Summary" autoResize defaultValue="long text" />);
        const ta = screen.getByRole("textbox");
        expect(ta.style.height).toBe("80px");
        const live = observers.filter((o) => !o.disconnected && o.targets.includes(ta));
        expect(live).toHaveLength(1);

        // Its own height write comes back as a resize too: ignored.
        scrollHeight = 96;
        act(() => live[0].cb());
        expect(ta.style.height).toBe("80px");

        // Narrower: the same text needs more lines.
        clientWidth = 270;
        scrollHeight = 120;
        act(() => live[0].cb());
        act(() => flushFrames());
        expect(ta.style.height).toBe("120px");
      } finally {
        sh.mockRestore();
        cw.mockRestore();
      }
    });

    it("writes the height a frame after the resize, never inside the observer callback", () => {
      let scrollHeight = 80;
      let clientWidth = 432;
      const sh = vi
        .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
        .mockImplementation(() => scrollHeight);
      const cw = vi
        .spyOn(HTMLTextAreaElement.prototype, "clientWidth", "get")
        .mockImplementation(() => clientWidth);
      try {
        const { unmount } = render(<TextArea aria-label="Summary" autoResize defaultValue="long text" />);
        const ta = screen.getByRole("textbox");
        const live = observers.filter((o) => !o.disconnected && o.targets.includes(ta));

        // A write inside the callback queues another notification for the
        // same element in the same frame: the "ResizeObserver loop" error.
        clientWidth = 270;
        scrollHeight = 120;
        act(() => live[0].cb());
        expect(ta.style.height).toBe("80px");
        act(() => flushFrames());
        expect(ta.style.height).toBe("120px");

        // Two resizes in one frame measure once; unmount drops a pending frame.
        clientWidth = 200;
        act(() => live[0].cb());
        clientWidth = 180;
        act(() => live[0].cb());
        expect(frames.size).toBe(1);
        unmount();
        expect(frames.size).toBe(0);
      } finally {
        sh.mockRestore();
        cw.mockRestore();
      }
    });

    it("observes nothing without autoResize, and lets go on unmount", () => {
      const { unmount, rerender } = render(<TextArea aria-label="Summary" />);
      expect(observers).toHaveLength(0);
      rerender(<TextArea aria-label="Summary" autoResize />);
      expect(observers).toHaveLength(1);
      unmount();
      expect(observers.every((o) => o.disconnected)).toBe(true);
    });
  });

  describe("Character Count", () => {
    it("renders character count when showCount and maxLength set", () => {
      render(<TextArea aria-label="test" showCount maxLength={100} value="hello" onChange={() => {}} />);
      expect(screen.getByText("5/100")).toBeInTheDocument();
    });

    it("does not render count when showCount=false", () => {
      render(<TextArea aria-label="test" showCount={false} maxLength={100} value="hello" onChange={() => {}} />);
      expect(screen.queryByText("5/100")).not.toBeInTheDocument();
    });

    it("the visible count is not a live region, so typing is not announced per keystroke", () => {
      render(<TextArea aria-label="test" showCount maxLength={50} value="hi" onChange={() => {}} />);
      const count = screen.getByText("2/50");
      expect(count).not.toHaveAttribute("aria-live");
      expect(count).not.toHaveAttribute("role");
      expect(count).not.toHaveAttribute("data-at-limit");
      expect(count).not.toHaveAttribute("data-near-limit");
      expect(document.querySelector('[data-slot="count"] + [role="status"]')).toBeEmptyDOMElement();
    });

    it("marks the count near and at the limit and announces the count once it is reached", () => {
      const { rerender } = render(<TextArea aria-label="test" showCount maxLength={10} value="123456789" onChange={() => {}} />);
      const count = document.querySelector('[data-slot="count"]')!;
      expect(count).toHaveAttribute("data-near-limit");
      expect(count).not.toHaveAttribute("data-at-limit");
      expect(document.querySelector('[data-slot="count"] + [role="status"]')).toBeEmptyDOMElement();
      rerender(<TextArea aria-label="test" showCount maxLength={10} value="1234567890" onChange={() => {}} />);
      expect(count).toHaveAttribute("data-at-limit");
      expect(document.querySelector('[data-slot="count"] + [role="status"]')).toHaveTextContent("10/10");
    });

    // Full is not wrong: maxLength stopped the typing. A red count beside a
    // success message said two opposite things about one valid field.
    it("emphasises the count at the limit without the error colour", () => {
      render(<TextArea aria-label="test" showCount maxLength={5} success value="12345" onChange={() => {}} />);
      const tokens = (document.querySelector('[data-slot="count"]')!.getAttribute("class") ?? "").split(/\s+/);
      expect(tokens.some((t) => t.includes("text-cl-error"))).toBe(false);
      expect(tokens).toContain("data-[at-limit]:text-cl-text-secondary");
    });

    it("links count to textarea via aria-describedby", () => {
      render(<TextArea id="test-ta" aria-label="test" showCount maxLength={100} value="hello" onChange={() => {}} />);
      expect(screen.getByRole("textbox").getAttribute("aria-describedby")).toContain("test-ta-count");
    });

    it("applies classes.count", () => {
      render(<TextArea aria-label="test" showCount maxLength={10} value="" onChange={() => {}} classes={{ count: "custom-count" }} />);
      expect(document.querySelector(".custom-count")).toBeInTheDocument();
    });
  });

  describe("onValueChange", () => {
    it("calls onValueChange with string value", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<TextArea label="Name" onValueChange={onValueChange} />);
      await user.type(screen.getByRole("textbox"), "hi");
      expect(onValueChange).toHaveBeenCalledTimes(2);
      expect(onValueChange).toHaveBeenNthCalledWith(1, "h");
      expect(onValueChange).toHaveBeenNthCalledWith(2, "hi");
    });

    it("calls both onChange and onValueChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const onValueChange = vi.fn();
      render(<TextArea label="Name" onChange={onChange} onValueChange={onValueChange} />);
      await user.type(screen.getByRole("textbox"), "a");
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledWith("a");
    });
  });

  describe("Icons", () => {
    it("renders start icon", () => {
      render(<TextArea aria-label="test" startIcon={<span data-testid="start">S</span>} />);
      expect(screen.getByTestId("start")).toBeInTheDocument();
    });

    it("renders end icon", () => {
      render(<TextArea aria-label="test" endIcon={<span data-testid="end">E</span>} />);
      expect(screen.getByTestId("end")).toBeInTheDocument();
    });
  });

  describe("Clickable Icons", () => {
    it("calls onStartIconClick when start icon clicked", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<TextArea aria-label="test" startIcon={<span>S</span>} onStartIconClick={onClick} startIconAriaLabel="Format" />);
      await user.click(screen.getByRole("button", { name: "Format" }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ type: "click" }));
    });

    it("calls onEndIconClick when end icon clicked", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<TextArea aria-label="test" endIcon={<span>E</span>} onEndIconClick={onClick} endIconAriaLabel="Send" />);
      await user.click(screen.getByRole("button", { name: "Send" }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ type: "click" }));
    });

    it("does not render button role when no onClick handler", () => {
      render(<TextArea aria-label="test" startIcon={<span>S</span>} />);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("renders loader when loading=true", () => {
      render(<TextArea aria-label="test" loading />);
      expect(document.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    });

    it("renders custom loader when provided", () => {
      render(<TextArea aria-label="test" loading loader={<span data-testid="loader">Loading</span>} />);
      expect(screen.getByTestId("loader")).toBeInTheDocument();
    });

    it("sets aria-busy on wrapper when loading", () => {
      render(<TextArea aria-label="test" loading />);
      expect(document.querySelector('[data-slot="wrapper"]')).toHaveAttribute("aria-busy", "true");
    });

    it("does not set aria-busy when not loading", () => {
      render(<TextArea aria-label="test" />);
      expect(document.querySelector('[data-slot="wrapper"]')).not.toHaveAttribute("aria-busy");
    });
  });

  describe("Size and Data Attributes", () => {
    it("sets data-size on container when size provided", () => {
      render(<TextArea label="Name" size="lg" className="test-container" />);
      expect(document.querySelector(".test-container")).toHaveAttribute("data-size", "lg");
    });

    it("does not set data-size when size is not provided", () => {
      render(<TextArea label="Name" className="test-container" />);
      expect(document.querySelector(".test-container")).not.toHaveAttribute("data-size");
    });

    it("sets data-readonly on container and textarea when readOnly", () => {
      render(<TextArea label="Name" readOnly value="x" className="test-container" />);
      expect(document.querySelector(".test-container")).toHaveAttribute("data-readonly", "true");
      expect(screen.getByRole("textbox")).toHaveAttribute("data-readonly", "true");
    });
  });

  describe("Rest Spread Safety", () => {
    it("does not allow rest props to override aria-invalid", () => {
      render(<TextArea aria-label="test" error {...{ "aria-invalid": false } as Record<string, unknown>} />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("Accessibility", () => {
    it("sets aria-required when required", () => {
      render(<TextArea aria-label="test" required />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-required", "true");
    });

    it("hides required asterisk from screen readers", () => {
      render(<TextArea label="Message" required />);
      expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
    });

    it("provides accessible name via label", () => {
      render(<TextArea label="Description" id="desc" />);
      expect(screen.getByRole("textbox")).toHaveAccessibleName("Description");
    });

    it("icon buttons have accessible labels", () => {
      render(
        <TextArea
          aria-label="test"
          startIcon={<span>S</span>}
          onStartIconClick={() => {}}
          startIconAriaLabel="Format"
          endIcon={<span>E</span>}
          onEndIconClick={() => {}}
          endIconAriaLabel="Send"
        />
      );
      expect(screen.getByRole("button", { name: "Format" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to textarea element", () => {
      const ref = vi.fn();
      render(<TextArea aria-label="test" ref={ref} />);
      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLTextAreaElement);
    });

    it("ref provides access to textarea methods", () => {
      let taRef: HTMLTextAreaElement | null = null;
      render(<TextArea aria-label="test" ref={(el) => { taRef = el; }} defaultValue="test" />);
      expect(taRef).not.toBeNull();
      expect(taRef!.value).toBe("test");
    });
  });

  describe("Multiline", () => {
    it("keeps newlines in the value", async () => {
      const user = userEvent.setup();
      render(<TextArea label="Bio" />);

      const textarea = screen.getByRole("textbox");
      await user.click(textarea);
      await user.type(textarea, "first{enter}second");

      expect(textarea).toHaveValue("first\nsecond");
    });

    it("reports newlines through onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<TextArea label="Bio" onValueChange={onValueChange} />);

      await user.click(screen.getByRole("textbox"));
      await user.type(screen.getByRole("textbox"), "a{enter}b");

      expect(onValueChange).toHaveBeenLastCalledWith("a\nb");
    });

    it("does not submit its form on Enter", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());

      render(
        <form onSubmit={onSubmit}>
          <TextArea label="Bio" name="bio" />
        </form>
      );

      const textarea = screen.getByRole("textbox");
      await user.click(textarea);
      await user.type(textarea, "line{enter}");

      expect(onSubmit).not.toHaveBeenCalled();
      expect(textarea).toHaveValue("line\n");
    });
  });

  describe("Label Association", () => {
    it("focuses the textarea when its label is clicked", async () => {
      const user = userEvent.setup();
      render(<TextArea label="Bio" />);

      const textarea = screen.getByRole("textbox");
      expect(textarea).not.toHaveFocus();

      await user.click(screen.getByText("Bio"));

      expect(textarea).toHaveFocus();
    });
  });

  describe("Form Participation", () => {
    it("submits its value under the given name", async () => {
      const user = userEvent.setup();
      let submitted: FormData | null = null;
      // `currentTarget` is null by the time the assertion runs, so the form is
      // read inside the handler rather than off the recorded call.
      const onSubmit = vi.fn((e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        submitted = new FormData(e.currentTarget);
      });

      render(
        <form onSubmit={onSubmit}>
          <TextArea label="Bio" name="bio" defaultValue="hello" />
          <button type="submit">Submit</button>
        </form>
      );

      await user.click(screen.getByRole("button", { name: "Submit" }));

      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(submitted!.get("bio")).toBe("hello");
    });

    it("blocks submission when required and empty", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());

      render(
        <form onSubmit={onSubmit}>
          <TextArea label="Bio" name="bio" required />
          <button type="submit">Submit</button>
        </form>
      );

      await user.click(screen.getByRole("button", { name: "Submit" }));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("gives each instance a distinct id so labels do not cross-wire", () => {
      render(
        <form>
          <TextArea label="First" name="first" />
          <TextArea label="Second" name="second" />
        </form>
      );

      const [first, second] = screen.getAllByRole("textbox");
      expect(first.id).not.toBe(second.id);
      expect(screen.getByText("First")).toHaveAttribute("for", first.id);
      expect(screen.getByText("Second")).toHaveAttribute("for", second.id);
    });
  });

  describe("Custom Styling", () => {
    it("applies className to root container", () => {
      render(<TextArea aria-label="test" className="custom-container" />);
      expect(document.querySelector(".custom-container")).toBeInTheDocument();
    });

    it("applies classes.wrapper to wrapper", () => {
      render(<TextArea aria-label="test" classes={{ control: "custom-wrapper" }} />);
      expect(document.querySelector(".custom-wrapper")).toBeInTheDocument();
    });

    it("applies classes.textarea to textarea element", () => {
      render(<TextArea aria-label="test" classes={{ input: "ta-style" }} />);
      expect(screen.getByRole("textbox")).toHaveClass("ta-style");
    });

    it("applies classes.label to label", () => {
      render(<TextArea label="Message" classes={{ label: "custom-label" }} />);
      expect(screen.getByText("Message")).toHaveClass("custom-label");
    });

    it("applies classes.error to error message", () => {
      render(<TextArea aria-label="test" error errorMessage="Error" classes={{ message: "custom-error" }} />);
      expect(screen.getByRole("alert")).toHaveClass("custom-error");
    });
  });

  describe("Disabled Icon Buttons", () => {
    it("disables icon button when textarea is disabled", () => {
      render(<TextArea label="Msg" disabled startIcon={<span>S</span>} onStartIconClick={() => {}} startIconAriaLabel="Format" />);
      expect(screen.getByRole("button", { name: "Format" })).toBeDisabled();
    });

    it("disables icon button when textarea is loading", () => {
      render(<TextArea label="Msg" loading endIcon={<span>E</span>} onEndIconClick={() => {}} endIconAriaLabel="Send" />);
      expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    });
  });
});

describe("TextAreaLabel", () => {
  it("renders label text", () => {
    render(<TextAreaLabel label="Message" htmlFor="msg" />);
    expect(screen.getByText("Message")).toBeInTheDocument();
  });

  it("renders required indicator", () => {
    render(<TextAreaLabel label="Message" htmlFor="msg" required />);
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("associates with textarea via htmlFor", () => {
    render(<TextAreaLabel label="Message" htmlFor="msg-input" />);
    expect(screen.getByText("Message")).toHaveAttribute("for", "msg-input");
  });

  it("applies className", () => {
    render(<TextAreaLabel label="Message" htmlFor="msg" className="custom-label" />);
    expect(screen.getByText("Message")).toHaveClass("custom-label");
  });
  describe("Size", () => {
    const classesOf = (el: Element | null) =>
      new Set((el?.getAttribute("class") ?? "").split(/\s+/).filter(Boolean));

    it("paints each size, and md is what an unset prop renders", () => {
      const { container, rerender } = render(<TextArea label="Email" size="sm" />);
      for (const [size, pad, text] of [
        ["sm", "py-1.5", "text-xs"],
        ["md", "py-2.5", "text-sm"],
        ["lg", "py-3.5", "text-base"],
      ] as const) {
        rerender(<TextArea label="Email" size={size} />);
        const cls = classesOf(container.querySelector("textarea"));
        expect(cls.has(pad), `${size} lost ${pad}`).toBe(true);
        expect(cls.has(text), `${size} lost ${text}`).toBe(true);
      }
      rerender(<TextArea label="Email" />);
      const unset = classesOf(container.querySelector("textarea"));
      expect(unset.has("py-2.5")).toBe(true);
      expect(unset.has("text-sm")).toBe(true);
    });

    // iOS Safari zooms the page when a focused field's text is under 16px.
    it("paints 16px type on a coarse pointer for sm and md, and a consumer's text-* replaces it", () => {
      const { container, rerender } = render(<TextArea label="Bio" size="sm" />);
      const sm = classesOf(container.querySelector("textarea"));
      // Not `/4`: 16px type on a 16px line let one line's descenders touch the
      // next line's ascenders. The 20px line pays for itself out of padding.
      expect(sm.has("pointer-coarse:text-base/5")).toBe(true);
      expect(sm.has("pointer-coarse:py-1")).toBe(true);
      expect([...sm].some((c) => c.startsWith("pointer-coarse:text-base/4"))).toBe(false);
      rerender(<TextArea label="Bio" />);
      expect(classesOf(container.querySelector("textarea")).has("pointer-coarse:text-base/5")).toBe(true);
      rerender(<TextArea label="Bio" classes={{ input: "text-lg" }} />);
      const custom = classesOf(container.querySelector("textarea"));
      expect(custom.has("text-lg")).toBe(true);
      expect([...custom].some((c) => c.startsWith("pointer-coarse:text-"))).toBe(false);
    });

    it("emits data-size only when the consumer asked for one", () => {
      const { container, rerender } = render(<TextArea label="Email" size="lg" />);
      expect(container.querySelector("[data-size]")).not.toBeNull();
      rerender(<TextArea label="Email" />);
      expect(container.querySelector("[data-size]")).toBeNull();
    });

    it("lets a consumer's classes beat the size", () => {
      /**
       * Variants stripped before the comparison: `data-[size=lg]:py-3.5` is not
       * the token `py-3.5`, so a check for the bare name passes against exactly
       * the form that defeats a consumer — which is how `border-none` beat a
       * consumer's `border` one layer down.
       */
      const { container } = render(
        <TextArea label="Email" size="lg" classes={{ input: "py-1 text-lg" }} />,
      );
      const base = new Set(
        [...classesOf(container.querySelector("textarea"))].map((c) =>
          c.slice(c.lastIndexOf(":") + 1),
        ),
      );
      expect(base.has("py-1")).toBe(true);
      expect(base.has("py-3.5"), "the size's padding survived the consumer's").toBe(false);
      expect(base.has("text-lg")).toBe(true);
      expect(base.has("text-base"), "the size's type survived").toBe(false);
    });
  });
});
