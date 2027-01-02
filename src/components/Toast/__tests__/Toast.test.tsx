import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { ToastProvider, useToast } from "../index.js";
import { Modal } from "../../Modal/index.js";
import { Drawer, DrawerBody } from "../../Drawer/index.js";
import { Dropdown } from "../../Dropdown/index.js";
import { CascadingDropdown } from "../../CascadingDropdown/index.js";
import { Table } from "../../Table/index.js";
import { DatePicker } from "../../DatePicker/index.js";

const TestConsumer = ({
  onMount,
}: {
  onMount?: (api: ReturnType<typeof useToast>) => void;
}) => {
  const toast = useToast();

  if (onMount) {
    onMount(toast);
  }

  return (
    <div>
      <button onClick={() => toast.success("Success message")}>Success</button>
      <button onClick={() => toast.error("Error message")}>Error</button>
      <button onClick={() => toast.warning("Warning message")}>Warning</button>
      <button onClick={() => toast.info("Info message")}>Info</button>
      <button onClick={() => toast.toast("Simple message")}>Simple</button>
      <button onClick={() => toast.dismissAll()}>Dismiss All</button>
    </div>
  );
};

const renderWithProvider = (
  ui?: React.ReactNode,
  providerProps?: Partial<Parameters<typeof ToastProvider>[0]>
) => {
  return render(
    <ToastProvider {...providerProps}>
      {ui ?? <TestConsumer />}
    </ToastProvider>
  );
};

describe("Toast", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  describe("Rendering", () => {
    it("renders toast with message when triggered", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderWithProvider();

      await user.click(screen.getByRole("button", { name: "Success" }));

      expect(screen.getByRole("status")).toBeInTheDocument();
      expect(screen.getByText("Success message")).toBeInTheDocument();
    });

    it("renders toast with description when provided", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.success("Title", { description: "Description text" });
      });

      expect(screen.getByText("Title")).toBeInTheDocument();
      expect(screen.getByText("Description text")).toBeInTheDocument();
    });

    it("renders custom content when content prop is provided", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.toast({
          content: <div data-testid="custom-content">Custom Content</div>,
        });
      });

      expect(screen.getByTestId("custom-content")).toBeInTheDocument();
    });

    it("renders custom icon when icon prop is provided", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.success("Message", {
          icon: <span data-testid="custom-icon">★</span>,
        });
      });

      expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
    });

    it("applies correct variant styling via data-variant attribute", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderWithProvider();

      await user.click(screen.getByRole("button", { name: "Error" }));

      expect(screen.getByRole("alert")).toHaveAttribute(
        "data-variant",
        "error"
      );
    });
  });

  describe("Toast Variants", () => {
    it.each(["success", "error", "warning", "info"] as const)(
      "renders %s toast with correct variant attribute",
      async (type) => {
        const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
        renderWithProvider();

        const buttonName = type.charAt(0).toUpperCase() + type.slice(1);
        await user.click(screen.getByRole("button", { name: buttonName }));

        const role = type === "error" || type === "warning" ? "alert" : "status";
        expect(screen.getByRole(role)).toHaveAttribute(
          "data-variant",
          type
        );
      }
    );

    it("renders toast via generic toast() method with string", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderWithProvider();

      await user.click(screen.getByRole("button", { name: "Simple" }));

      expect(screen.getByText("Simple message")).toBeInTheDocument();
    });
  });

  describe("Close Button", () => {
    it("renders close button by default", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderWithProvider();

      await user.click(screen.getByRole("button", { name: "Success" }));

      expect(
        screen.getByRole("button", { name: "Close notification" })
      ).toBeInTheDocument();
    });

    it("hides close button when showCloseButton is false", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { showCloseButton: false });
      });

      expect(
        screen.queryByRole("button", { name: "Close notification" })
      ).not.toBeInTheDocument();
    });

    it("dismisses toast when close button is clicked", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderWithProvider();

      await user.click(screen.getByRole("button", { name: "Success" }));

      expect(screen.getByRole("status")).toBeInTheDocument();

      const closeButton = screen.getByRole("button", { name: "Close notification" });
      fireEvent.click(closeButton);

      await act(async () => {
        vi.advanceTimersByTime(300);
      });

      await waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });
    });

    it("calls onDismiss callback when toast is dismissed", async () => {
      const onDismiss = vi.fn();
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      let id = "";
      await act(async () => {
        id = toastApi.info("Message", { onDismiss });
      });

      const closeButton = screen.getByRole("button", { name: "Close notification" });
      fireEvent.click(closeButton);

      expect(onDismiss).toHaveBeenCalledTimes(1);
      expect(onDismiss).toHaveBeenCalledWith(id);
    });
  });

  describe("Auto-dismiss", () => {
    it("auto-dismisses after duration expires", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />,
        { defaultDuration: 1000 }
      );

      await act(async () => {
        toastApi.info("Message");
      });

      expect(screen.getByRole("status")).toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(1200);
      });

      await waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });
    });

    it("does not auto-dismiss when duration is Infinity", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Persistent", { duration: Infinity });
      });

      await act(async () => {
        vi.advanceTimersByTime(10000);
      });

      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("does not auto-dismiss when duration is 0 or negative", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { duration: 0 });
      });

      await act(async () => {
        vi.advanceTimersByTime(10000);
      });

      expect(screen.getByRole("status")).toBeInTheDocument();
    });
  });

  describe("Progress Bar", () => {
    it("renders progress bar by default", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />,
        { defaultDuration: 5000 }
      );

      await act(async () => {
        toastApi.info("Message");
      });

      const toast = screen.getByRole("status");
      const progressBar = toast.querySelector('[style*="width"]');
      expect(progressBar).toBeInTheDocument();
    });

    it("hides progress bar when showProgress is false", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { showProgress: false });
      });

      const toast = screen.getByRole("status");
      const progressContainer = toast.querySelector(".absolute.bottom-0");
      expect(progressContainer).not.toBeInTheDocument();
    });

    it("hides progress bar when duration is Infinity", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { duration: Infinity });
      });

      const toast = screen.getByRole("status");
      const progressContainer = toast.querySelector(".absolute.bottom-0");
      expect(progressContainer).not.toBeInTheDocument();
    });
  });

  describe("Pause on Hover", () => {
    it("pauses timer on mouse enter", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />,
        { defaultDuration: 2000 }
      );

      await act(async () => {
        toastApi.info("Message");
      });

      const toast = screen.getByRole("status");
      fireEvent.mouseEnter(toast);

      await act(async () => {
        vi.advanceTimersByTime(3000);
      });

      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("resumes timer on mouse leave", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />,
        { defaultDuration: 2000 }
      );

      await act(async () => {
        toastApi.info("Message");
      });

      const toast = screen.getByRole("status");
      fireEvent.mouseEnter(toast);
      fireEvent.mouseLeave(toast);

      await act(async () => {
        vi.advanceTimersByTime(2500);
      });

      await waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });
    });

    it("does not pause when pauseOnHover is false", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { pauseOnHover: false, duration: 2000 });
      });

      const toast = screen.getByRole("status");
      fireEvent.mouseEnter(toast);

      await act(async () => {
        vi.advanceTimersByTime(2500);
      });

      await waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });
    });
  });

  // WCAG 2.2.1: a keyboard or screen-reader user reading the toast holds it the
  // way a pointer over it does, and the two holds combine.
  describe("Pause on Focus", () => {
    const showToast = async (options?: { pauseOnHover?: boolean }) => {
      let toastApi: ReturnType<typeof useToast>;
      renderWithProvider(<TestConsumer onMount={(api) => (toastApi = api)} />);
      await act(async () => {
        toastApi.info("Message", { duration: 2000, ...options });
      });
      const toast = screen.getByRole("status");
      const close = screen.getByRole("button", { name: "Close notification" });
      return { toast, close };
    };
    const advance = async (ms: number) => {
      await act(async () => {
        vi.advanceTimersByTime(ms);
      });
    };
    const gone = () =>
      waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });

    it("pauses while focus is inside", async () => {
      const { close } = await showToast();
      act(() => close.focus());
      await advance(3000);
      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("resumes when focus leaves", async () => {
      const { close } = await showToast();
      act(() => close.focus());
      await advance(3000);
      expect(screen.getByRole("status")).toBeInTheDocument();
      act(() => close.blur());
      await advance(2500);
      await gone();
    });

    it("stays paused when the pointer leaves while focus is still inside", async () => {
      const { toast, close } = await showToast();
      fireEvent.mouseEnter(toast);
      act(() => close.focus());
      fireEvent.mouseLeave(toast);
      await advance(3000);
      expect(screen.getByRole("status")).toBeInTheDocument();
      act(() => close.blur());
      await advance(2500);
      await gone();
    });

    it("stays paused when focus leaves while the pointer is still over it", async () => {
      const { toast, close } = await showToast();
      act(() => close.focus());
      await advance(3000);
      expect(screen.getByRole("status")).toBeInTheDocument();
      fireEvent.mouseEnter(toast);
      act(() => close.blur());
      await advance(3000);
      expect(screen.getByRole("status")).toBeInTheDocument();
      fireEvent.mouseLeave(toast);
      await advance(2500);
      await gone();
    });

    it("pauses on focus when pauseOnHover is false", async () => {
      const { close } = await showToast({ pauseOnHover: false });
      act(() => close.focus());
      await advance(3000);
      expect(screen.getByRole("status")).toBeInTheDocument();
    });
  });

  describe("Programmatic Dismiss", () => {
    it("dismisses specific toast by id", async () => {
      let toastApi: ReturnType<typeof useToast>;
      let toastId: string;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastId = toastApi.info("Message", { duration: Infinity });
      });

      expect(screen.getByRole("status")).toBeInTheDocument();

      await act(async () => {
        toastApi.dismiss(toastId);
      });

      await act(async () => {
        vi.advanceTimersByTime(300);
      });

      await waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });
    });

    it("dismisses all toasts", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message 1", { duration: Infinity });
        toastApi.info("Message 2", { duration: Infinity });
        toastApi.info("Message 3", { duration: Infinity });
      });

      expect(screen.getAllByRole("status")).toHaveLength(3);

      await user.click(screen.getByRole("button", { name: "Dismiss All" }));

      await act(async () => {
        vi.advanceTimersByTime(300);
      });

      await waitFor(() => {
        expect(screen.queryAllByRole("status")).toHaveLength(0);
      });
    });
  });

  describe("Max Toasts", () => {
    it("limits visible toasts to maxToasts", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />,
        { maxToasts: 3 }
      );

      await act(async () => {
        for (let i = 0; i < 5; i++) {
          toastApi.info(`Message ${i}`, { duration: Infinity });
        }
      });

      await act(async () => {
        vi.advanceTimersByTime(300);
      });

      await waitFor(() => {
        expect(screen.getAllByRole("status").length).toBeLessThanOrEqual(3);
      });
    });
  });

  describe("Keyboard Accessibility", () => {
    it("dismisses toast on Escape when closeOnEscape is true on provider", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />,
        { closeOnEscape: true }
      );

      await act(async () => {
        toastApi.info("Message", { duration: Infinity });
      });

      const toast = screen.getByRole("status");
      expect(toast).toBeInTheDocument();

      await user.keyboard("{Escape}");

      await act(async () => {
        vi.advanceTimersByTime(300);
      });

      await waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });
    });

    it("dismisses only the newest toast on Escape by default, through its onDismiss", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      let toastApi: ReturnType<typeof useToast>;
      const onOlder = vi.fn();
      const onNewer = vi.fn();

      renderWithProvider(<TestConsumer onMount={(api) => (toastApi = api)} />);

      await act(async () => {
        toastApi.info("Older", { duration: Infinity, onDismiss: onOlder });
        toastApi.info("Newer", { duration: Infinity, onDismiss: onNewer });
      });

      await user.keyboard("{Escape}");
      await act(async () => {
        vi.advanceTimersByTime(600);
      });

      await waitFor(() => {
        expect(screen.queryByText("Newer")).not.toBeInTheDocument();
      });
      expect(screen.getByText("Older")).toBeInTheDocument();
      expect(onNewer).toHaveBeenCalledTimes(1);
      expect(onOlder).not.toHaveBeenCalled();
    });

    it("sends a second Escape to the next toast, not the one still leaving", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      let toastApi: ReturnType<typeof useToast>;
      const onOlder = vi.fn();
      const onNewer = vi.fn();

      renderWithProvider(<TestConsumer onMount={(api) => (toastApi = api)} />);

      await act(async () => {
        toastApi.info("Older", { duration: Infinity, onDismiss: onOlder });
        toastApi.info("Newer", { duration: Infinity, onDismiss: onNewer });
      });

      await user.keyboard("{Escape}");
      await user.keyboard("{Escape}");

      expect(onNewer).toHaveBeenCalledTimes(1);
      expect(onOlder).toHaveBeenCalledTimes(1);
    });

    it("does not dismiss on Escape when closeOnEscape is false", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />,
        { closeOnEscape: false }
      );

      await act(async () => {
        toastApi.info("Message 1", { duration: Infinity });
        toastApi.info("Message 2", { duration: Infinity });
      });

      await user.keyboard("{Escape}");
      await act(async () => {
        vi.advanceTimersByTime(600);
      });

      expect(screen.getAllByRole("status")).toHaveLength(2);
    });

    it("close button is focusable", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { duration: Infinity });
      });

      const closeButton = screen.getByRole("button", {
        name: "Close notification",
      });
      closeButton.focus();

      expect(closeButton).toHaveFocus();
    });

    it("dismisses toast via Enter on close button", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { duration: Infinity });
      });

      const closeButton = screen.getByRole("button", {
        name: "Close notification",
      });
      closeButton.focus();

      fireEvent.keyDown(closeButton, { key: "Enter" });
      fireEvent.click(closeButton);

      await act(async () => {
        vi.advanceTimersByTime(300);
      });

      await waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });
    });

    it("dismisses toast via Space on close button", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { duration: Infinity });
      });

      const closeButton = screen.getByRole("button", {
        name: "Close notification",
      });
      closeButton.focus();

      fireEvent.keyDown(closeButton, { key: " " });
      fireEvent.click(closeButton);

      await act(async () => {
        vi.advanceTimersByTime(300);
      });

      await waitFor(() => {
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });
    });
  });

  describe("Accessibility Attributes", () => {
    it("toast has correct role based on variant", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderWithProvider();

      await user.click(screen.getByRole("button", { name: "Success" }));

      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("close button has accessible label", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderWithProvider();

      await user.click(screen.getByRole("button", { name: "Success" }));

      expect(
        screen.getByRole("button", { name: "Close notification" })
      ).toBeInTheDocument();
    });

    it("toast container has role=region for accessibility", async () => {
      renderWithProvider();

      const container = document.querySelector('[role="region"]');
      expect(container).toBeInTheDocument();
    });

    it("toast container has aria-label='Notifications'", async () => {
      renderWithProvider();

      const container = document.querySelector('[aria-label="Notifications"]');
      expect(container).toBeInTheDocument();
    });
  });

  describe("Custom Styling", () => {
    it("applies custom classes to toast", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { classes: { root: "custom-toast-class" } });
      });

      expect(screen.getByRole("status")).toHaveClass("custom-toast-class");
    });

    it("applies custom style to toast", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { style: { maxWidth: "500px" } });
      });

      expect(screen.getByRole("status")).toHaveStyle({
        maxWidth: "500px",
      });
    });

    it("applies progressColor to progress bar", async () => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />
      );

      await act(async () => {
        toastApi.info("Message", { progressColor: "#ff0000" });
      });

      const toast = screen.getByRole("status");
      const progressBar = toast.querySelector('[style*="background-color"]');
      expect(progressBar).toHaveStyle({ backgroundColor: "#ff0000" });
    });
  });

  describe("Portal Cleanup", () => {
    it("removes portal element from DOM on unmount", async () => {
      const { unmount } = renderWithProvider(<TestConsumer />);

      const portalElements = Array.from(document.body.children).filter(
        (el) => (el as HTMLElement).style?.position === "fixed"
      );
      expect(portalElements.length).toBeGreaterThan(0);

      unmount();

      const portalElementsAfter = Array.from(document.body.children).filter(
        (el) => (el as HTMLElement).style?.position === "fixed"
      );
      expect(portalElementsAfter.length).toBe(0);
    });

    it("generates unique IDs across multiple provider instances", async () => {
      let api1: ReturnType<typeof useToast>;
      let api2: ReturnType<typeof useToast>;

      const { unmount: unmount1 } = render(
        <ToastProvider>
          <TestConsumer onMount={(api) => (api1 = api)} />
        </ToastProvider>
      );

      const { unmount: unmount2 } = render(
        <ToastProvider>
          <TestConsumer onMount={(api) => (api2 = api)} />
        </ToastProvider>
      );

      let id1: string;
      let id2: string;

      await act(async () => {
        id1 = api1.info("Toast 1", { duration: Infinity });
      });

      await act(async () => {
        vi.advanceTimersByTime(1);
      });

      await act(async () => {
        id2 = api2.info("Toast 2", { duration: Infinity });
      });

      expect(id1!).toBeTruthy();
      expect(id2!).toBeTruthy();
      expect(id1!).not.toBe(id2!);

      unmount1();
      unmount2();
    });
  });

  describe("Position", () => {
    it("pins the default bottom-end region to the inline end, which a right-to-left page puts on the left", () => {
      renderWithProvider();
      const region = screen.getByRole("region");
      expect(region.className.split(" ")).toEqual(expect.arrayContaining(["bottom-4", "end-4"]));
      expect(region.className).not.toMatch(/\b(left|right)-4\b/);
    });

    it("pins top-start to the inline start", () => {
      renderWithProvider(undefined, { position: "top-start" });
      expect(screen.getByRole("region").className.split(" ")).toEqual(expect.arrayContaining(["top-4", "start-4"]));
    });

    it.each([
      "top-start",
      "top-end",
      "top-center",
      "bottom-start",
      "bottom-end",
      "bottom-center",
    ] as const)("renders toasts in %s position", async (position) => {
      let toastApi: ReturnType<typeof useToast>;

      renderWithProvider(
        <TestConsumer onMount={(api) => (toastApi = api)} />,
        { position }
      );

      await act(async () => {
        toastApi.info("Message");
      });

      expect(screen.getByRole("status")).toBeInTheDocument();
    });
  });
});

describe("useToast Hook", () => {
  it("throws error when used outside ToastProvider", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(<TestConsumer />);
    }).toThrow("useToast must be used within a ToastProvider");

    consoleError.mockRestore();
  });

  it("returns stable API reference", async () => {
    const apiRefs: ReturnType<typeof useToast>[] = [];

    const Tracker = () => {
      const toast = useToast();
      useEffect(() => {
        apiRefs.push(toast);
      });
      return null;
    };

    const { rerender } = render(
      <ToastProvider>
        <Tracker />
      </ToastProvider>
    );

    rerender(
      <ToastProvider>
        <Tracker />
      </ToastProvider>
    );

    expect(apiRefs.length).toBeGreaterThanOrEqual(2);
    expect(apiRefs[0].toast).toBe(apiRefs[1].toast);
    expect(apiRefs[0].dismiss).toBe(apiRefs[1].dismiss);
    expect(apiRefs[0].dismissAll).toBe(apiRefs[1].dismissAll);
  });

  it("returns toast id from all methods", async () => {
    let toastApi: ReturnType<typeof useToast>;

    render(
      <ToastProvider>
        <TestConsumer onMount={(api) => (toastApi = api)} />
      </ToastProvider>
    );

    await act(async () => {
      const successId = toastApi.success("Success");
      const errorId = toastApi.error("Error");
      const warningId = toastApi.warning("Warning");
      const infoId = toastApi.info("Info");
      const toastId = toastApi.toast("Toast");

      expect(typeof successId).toBe("string");
      expect(typeof errorId).toBe("string");
      expect(typeof warningId).toBe("string");
      expect(typeof infoId).toBe("string");
      expect(typeof toastId).toBe("string");
    });
  });
});

import { getDefaultIcon } from "../utils/getDefaultIcon.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

describe("getDefaultIcon", () => {
  it("returns InfoIcon for unknown variant (default case)", () => {
    const icon = getDefaultIcon("unknown" as never);
    const { container } = render(<>{icon}</>);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});

/**
 * Escape closes the top layer and nothing under it.
 *
 * Every overlay marks the Escape it acts on — Modal and Drawer stop it,
 * Tooltip stops it, the dropdown family prevents its default — and the toast
 * listens last, on window, and ignores a marked one. These set
 * `closeOnEscape` explicitly so that each case exercised the old listener
 * too: under the old default of off, every one of them passed without
 * measuring anything.
 */
describe("Toast Escape layering", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  const Harness = ({ children }: { children?: React.ReactNode }) => (
    <ToastProvider closeOnEscape>
      <TestConsumer />
      {children}
    </ToastProvider>
  );

  const showToast = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole("button", { name: "Info" }));
    expect(screen.getByText("Info message")).toBeInTheDocument();
  };

  const settle = () =>
    act(async () => {
      vi.advanceTimersByTime(600);
    });

  it("closes an open Modal and leaves the toast", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onOpenChange = vi.fn();
    const { rerender } = render(<Harness />);
    await showToast(user);

    rerender(
      <Harness>
        <Modal open onOpenChange={onOpenChange} reduceMotion>
          <p>Dialog</p>
        </Modal>
      </Harness>
    );
    await user.keyboard("{Escape}");
    await settle();

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText("Info message")).toBeInTheDocument();
  });

  // The toast's listener went on document before the drawer's did, and two
  // bubble listeners on one node fire in the order they were added.
  it("closes a Drawer opened after the toast and leaves the toast", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onOpenChange = vi.fn();
    const { rerender } = render(<Harness />);
    await showToast(user);

    rerender(
      <Harness>
        <Drawer open onOpenChange={onOpenChange} aria-label="Panel" animationDuration={0}>
          <DrawerBody>Panel</DrawerBody>
        </Drawer>
      </Harness>
    );
    await user.keyboard("{Escape}");
    await settle();

    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Info message")).toBeInTheDocument();
  });

  it("does nothing to either while a Modal that declines Escape is open", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onOpenChange = vi.fn();
    const { rerender } = render(<Harness />);
    await showToast(user);

    rerender(
      <Harness>
        <Modal open onOpenChange={onOpenChange} closeOnEscape={false} reduceMotion>
          <p>Dialog</p>
        </Modal>
      </Harness>
    );
    await user.keyboard("{Escape}");
    await settle();

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByText("Info message")).toBeInTheDocument();
  });

  it("closes an open Dropdown menu and leaves the toast", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onOpenChange = vi.fn();
    const { rerender } = render(<Harness />);
    await showToast(user);

    rerender(
      <Harness>
        <Dropdown
          aria-label="Fruit"
          options={[{ value: "a", label: "Apple" }, { value: "b", label: "Banana" }]}
          onOpenChange={onOpenChange}
        />
      </Harness>
    );
    await user.click(screen.getByRole("combobox"));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    await user.keyboard("{Escape}");
    await settle();

    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByText("Info message")).toBeInTheDocument();
  });

  // A handler that marks Escape without acting on it takes the key from the
  // toast for nothing. Each surface below is tried both ways: focused with
  // nothing to close, where the toast must go, and acting, where it must stay.
  describe("surfaces that act on Escape only sometimes", () => {
    const cascadingOptions = [
      { value: "fruits", label: "Fruits" },
      { value: "grains", label: "Grains" },
    ];

    it("dismisses the toast from a closed CascadingDropdown trigger", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const { rerender } = render(<Harness />);
      await showToast(user);

      rerender(
        <Harness>
          <CascadingDropdown aria-label="Category" options={cascadingOptions} />
        </Harness>
      );
      const trigger = screen.getByRole("button", { name: "Category" });
      act(() => trigger.focus());
      expect(trigger).toHaveAttribute("aria-expanded", "false");

      await user.keyboard("{Escape}");
      await settle();

      await waitFor(() => {
        expect(screen.queryByText("Info message")).not.toBeInTheDocument();
      });
    });

    it("closes an open CascadingDropdown and leaves the toast", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const { rerender } = render(<Harness />);
      await showToast(user);

      rerender(
        <Harness>
          <CascadingDropdown aria-label="Category" options={cascadingOptions} />
        </Harness>
      );
      const trigger = screen.getByRole("button", { name: "Category" });
      await user.click(trigger);
      expect(trigger).toHaveAttribute("aria-expanded", "true");

      await user.keyboard("{Escape}");
      await settle();

      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(screen.getByText("Info message")).toBeInTheDocument();
    });

    const people = [
      { id: "1", name: "Alice" },
      { id: "2", name: "Bob" },
    ];
    const peopleColumns = [{ accessorKey: "name", header: "Name" }];

    // The grid's Escape resets the roving tab stop and tells the consumer no
    // row is hovered. Nothing closes and nothing is cancelled.
    it("dismisses the toast from a focused Table cell", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const { rerender } = render(<Harness />);
      await showToast(user);

      rerender(
        <Harness>
          <Table columns={peopleColumns} data={people} getRowId={(row) => row.id} />
        </Harness>
      );
      const [cell] = screen.getAllByRole("gridcell");
      act(() => cell.focus());

      await user.keyboard("{Escape}");
      await settle();

      await waitFor(() => {
        expect(screen.queryByText("Info message")).not.toBeInTheDocument();
      });
    });

    it("cancels a Table cell edit and leaves the toast", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onCellEdit = vi.fn();
      const { rerender } = render(<Harness />);
      await showToast(user);

      rerender(
        <Harness>
          <Table
            columns={peopleColumns}
            data={people}
            getRowId={(row) => row.id}
            editable
            onCellEdit={onCellEdit}
          />
        </Harness>
      );
      const [cell] = screen.getAllByRole("gridcell");
      await user.dblClick(cell);
      expect(screen.getByDisplayValue("Alice")).toHaveFocus();

      await user.keyboard("{Escape}");
      await settle();

      expect(screen.queryByDisplayValue("Alice")).not.toBeInTheDocument();
      expect(onCellEdit).not.toHaveBeenCalled();
      expect(screen.getByText("Info message")).toBeInTheDocument();
    });

    // No closed case for the calendar's own handlers: a closed calendar is
    // unmounted, or `display: none` under `keepMounted`, so no day cell can
    // hold focus while it is shut. The closed case is the field's trigger.
    it("dismisses the toast from a DatePicker whose calendar is shut", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const { rerender } = render(<Harness />);
      await showToast(user);

      rerender(
        <Harness>
          <DatePicker label="Date" />
        </Harness>
      );
      const trigger = screen.getByRole("combobox");
      act(() => trigger.focus());

      await user.keyboard("{Escape}");
      await settle();

      await waitFor(() => {
        expect(screen.queryByText("Info message")).not.toBeInTheDocument();
      });
    });

    it("closes an open DatePicker calendar from a day and leaves the toast", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const { rerender } = render(<Harness />);
      await showToast(user);

      rerender(
        <Harness>
          <DatePicker label="Date" />
        </Harness>
      );
      const trigger = screen.getByRole("combobox");
      await user.click(trigger);
      const [day] = await screen.findAllByRole("gridcell");
      act(() => day.focus());

      await user.keyboard("{Escape}");
      await settle();

      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(screen.getByText("Info message")).toBeInTheDocument();
    });
  });
});

describe("Toast round-1 QA fixes", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  const setup = (providerProps?: Partial<Parameters<typeof ToastProvider>[0]>) => {
    let api!: ReturnType<typeof useToast>;
    render(
      <ToastProvider {...providerProps}>
        <TestConsumer onMount={(a) => (api = a)} />
        <input aria-label="Field" />
      </ToastProvider>,
    );
    return () => api;
  };

  // TOAST-01
  it("does not pull focus back when the user has moved on before the toast leaves", async () => {
    const api = setup({ defaultDuration: 1000 });
    const trigger = screen.getByRole("button", { name: "Info" });
    act(() => trigger.focus());
    await act(async () => {
      api().info("Saved");
    });
    const field = screen.getByRole("textbox", { name: "Field" });
    act(() => field.focus());
    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(field);
  });

  it("returns focus to the trigger when the toast is closed from inside it", async () => {
    const api = setup();
    const trigger = screen.getByRole("button", { name: "Info" });
    act(() => trigger.focus());
    await act(async () => {
      api().info("Saved", { duration: Infinity });
    });
    const close = screen.getByRole("button", { name: "Close notification" });
    act(() => close.focus());
    fireEvent.click(close);
    expect(document.activeElement).toBe(trigger);
  });

  it("does not pull focus back on dismissAll when focus is outside the toasts", async () => {
    const api = setup();
    act(() => screen.getByRole("button", { name: "Info" }).focus());
    await act(async () => {
      api().info("One", { duration: Infinity });
    });
    const field = screen.getByRole("textbox", { name: "Field" });
    act(() => field.focus());
    await act(async () => {
      api().dismissAll();
      vi.advanceTimersByTime(1000);
    });
    expect(document.activeElement).toBe(field);
  });

  // TOAST-14
  it("moves focus to the notifications region on F8, and Escape returns it", async () => {
    const api = setup();
    const field = screen.getByRole("textbox", { name: "Field" });
    act(() => field.focus());
    await act(async () => {
      api().info("Saved", { duration: Infinity });
    });
    fireEvent.keyDown(window, { key: "F8" });
    const region = screen.getByRole("region", { name: "Notifications" });
    expect(document.activeElement).toBe(region);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(document.activeElement).toBe(field);
  });

  it("ignores F8 when no toast is showing", () => {
    setup();
    const field = screen.getByRole("textbox", { name: "Field" });
    act(() => field.focus());
    fireEvent.keyDown(window, { key: "F8" });
    expect(document.activeElement).toBe(field);
  });

  // TOAST-13
  it("renders no icon when icon is null", async () => {
    const api = setup();
    await act(async () => {
      api().success("", { icon: null, content: <p>Custom</p> });
    });
    expect(screen.getByRole("status").querySelector("svg:not(button svg)")).toBeNull();
  });

  it("still renders the variant icon when icon is omitted", async () => {
    const api = setup();
    await act(async () => {
      api().success("Done");
    });
    expect(screen.getByRole("status").querySelector("svg:not(button svg)")).not.toBeNull();
  });

  // TOAST-17
  it("does not pause on the compatibility mouseenter a touch tap sends", async () => {
    const api = setup({ defaultDuration: 2000 });
    await act(async () => {
      api().info("Tapped");
    });
    const toast = screen.getByRole("status");
    fireEvent.pointerEnter(toast, { pointerType: "touch" });
    fireEvent.mouseEnter(toast);
    await act(async () => {
      vi.advanceTimersByTime(2600);
    });
    expect(screen.queryByText("Tapped")).not.toBeInTheDocument();
  });

  it("still pauses for a mouse pointer", async () => {
    const api = setup({ defaultDuration: 2000 });
    await act(async () => {
      api().info("Hovered");
    });
    const toast = screen.getByRole("status");
    fireEvent.pointerEnter(toast, { pointerType: "mouse" });
    fireEvent.mouseEnter(toast);
    await act(async () => {
      vi.advanceTimersByTime(2600);
    });
    expect(screen.getByText("Hovered")).toBeInTheDocument();
  });

  // TOAST-04 / TOAST-16
  it("caps the toast and its stack to the viewport and a readable width", async () => {
    const api = setup();
    await act(async () => {
      api().info("Wide");
    });
    const region = screen.getByRole("region", { name: "Notifications" });
    expect(region.className).toContain("max-w-[calc(100vw-2rem)]");
    expect(region.className).toContain("w-max");
    expect(screen.getByRole("status").className).toContain("max-w-md");
    expect(screen.getByRole("button", { name: "Close notification" }).className).toContain("after:-inset-2");
  });
});

describe("Toast round-2 QA fixes", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  const Capture = ({ onMount }: { onMount: (api: ReturnType<typeof useToast>) => void }) => {
    onMount(useToast());
    return null;
  };

  // V-01
  it("reports a toast pushed out by maxToasts to its onDismiss, once", async () => {
    let api!: ReturnType<typeof useToast>;
    render(
      <ToastProvider maxToasts={2} animationDuration={100}>
        <Capture onMount={(a) => (api = a)} />
      </ToastProvider>,
    );
    const onFirst = vi.fn();
    const onSecond = vi.fn();
    await act(async () => {
      api.info("First", { duration: 150, onDismiss: onFirst });
      api.info("Second", { duration: Infinity, onDismiss: onSecond });
      api.info("Third", { duration: Infinity });
    });
    expect(onFirst.mock.calls).toEqual([[expect.any(String)]]);
    // Its own duration runs out while it leaves: still one call.
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(onFirst).toHaveBeenCalledTimes(1);
    expect(onSecond).not.toHaveBeenCalled();
    expect(screen.queryByText("First")).not.toBeInTheDocument();
  });

  // V-08
  it("takes a toast pushed out by maxToasts out of the flow while it fades", async () => {
    let api!: ReturnType<typeof useToast>;
    render(
      <ToastProvider maxToasts={2} animationDuration={500}>
        <Capture onMount={(a) => (api = a)} />
      </ToastProvider>,
    );
    await act(async () => {
      api.info("First", { duration: Infinity });
      api.info("Second", { duration: Infinity });
      api.info("Third", { duration: Infinity });
    });
    const slot = (text: string) =>
      screen.getByText(text).closest("[data-toast-id]")!.parentElement!.parentElement as HTMLElement;
    // Still fading: out of the flow, behind, not clickable.
    expect(slot("First").style.position).toBe("absolute");
    expect(slot("First").style.zIndex).toBe("-1");
    expect(slot("First").style.pointerEvents).toBe("none");
    expect(slot("First")).toHaveAttribute("data-evicted");
    // The ones that stay hold their slots.
    expect(slot("Second").style.position).toBe("");
    expect(slot("Third").style.position).toBe("");
    expect(slot("Third")).not.toHaveAttribute("data-evicted");
  });

  // V-09
  it("takes a leaving toast out of the tab order while it fades", async () => {
    let api!: ReturnType<typeof useToast>;
    render(
      <ToastProvider maxToasts={2} animationDuration={500}>
        <Capture onMount={(a) => (api = a)} />
      </ToastProvider>,
    );
    let secondId = "";
    await act(async () => {
      api.info("First", { duration: Infinity });
      secondId = api.info("Second", { duration: Infinity });
      api.info("Third", { duration: Infinity });
    });
    const slot = (text: string) =>
      screen.getByText(text).closest("[data-toast-id]")!.parentElement!.parentElement as HTMLElement;
    // Pushed out by maxToasts: inert for the length of its fade.
    expect(slot("First")).toHaveAttribute("inert");
    expect(slot("Second")).not.toHaveAttribute("inert");
    expect(slot("Third")).not.toHaveAttribute("inert");
    // Dismissed: the same while it leaves.
    await act(async () => {
      api.dismiss(secondId);
    });
    expect(slot("Second")).toHaveAttribute("inert");
    expect(slot("Third")).not.toHaveAttribute("inert");
  });

  // V-09: inert drops focus to the body a frame later, so focus inside a toast
  // pushed out by maxToasts goes back now, not when the fade ends.
  it("returns focus at once when the toast holding it is pushed out by maxToasts", async () => {
    let api!: ReturnType<typeof useToast>;
    render(
      <ToastProvider maxToasts={1} animationDuration={500}>
        <Capture onMount={(a) => (api = a)} />
        <button type="button">Trigger</button>
      </ToastProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" });
    act(() => trigger.focus());
    await act(async () => {
      api.info("First", { duration: Infinity });
    });
    const close = screen.getByText("First").closest("[data-toast-id]")!.querySelector("button")!;
    act(() => close.focus());
    expect(close).toHaveFocus();
    await act(async () => {
      api.info("Second", { duration: Infinity });
    });
    expect(trigger).toHaveFocus();
  });

  // V-02
  it("keeps a toast added while dismissAll's toasts are leaving", async () => {
    let api!: ReturnType<typeof useToast>;
    render(
      <ToastProvider animationDuration={500}>
        <Capture onMount={(a) => (api = a)} />
      </ToastProvider>,
    );
    await act(async () => {
      api.info("Old", { duration: Infinity });
    });
    await act(async () => {
      api.dismissAll();
      vi.advanceTimersByTime(200);
    });
    await act(async () => {
      api.info("New", { duration: Infinity });
    });
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText("Old")).not.toBeInTheDocument();
    expect(screen.getByText("New")).toBeInTheDocument();
  });

  // V-04 / V-06
  it("moves F8 through every provider's region in turn", async () => {
    let page!: ReturnType<typeof useToast>;
    let local!: ReturnType<typeof useToast>;
    render(
      <ToastProvider>
        <Capture onMount={(a) => (page = a)} />
        <input aria-label="Field" />
        <ToastProvider containerAriaLabel="Local">
          <Capture onMount={(a) => (local = a)} />
        </ToastProvider>
      </ToastProvider>,
    );
    const field = screen.getByRole("textbox", { name: "Field" });
    act(() => field.focus());
    await act(async () => {
      page.info("Page", { duration: Infinity });
      local.info("Local one", { duration: Infinity });
    });
    const regions = screen.getAllByRole("region");
    const seen: (string | null)[] = [];
    for (let i = 0; i < 3; i++) {
      fireEvent.keyDown(window, { key: "F8" });
      seen.push(document.activeElement?.getAttribute("aria-label") ?? null);
    }
    const order = regions.map((r) => r.getAttribute("aria-label"));
    expect(seen).toEqual([order[0], order[1], order[0]]);
    // The library's ring, not the browser outline.
    expect(regions[0].className).toContain("focus-visible:ring-cl-accent");
    // Escape in the second region closes that region's toast, not the first
    // provider's, and focus goes back to the page.
    fireEvent.keyDown(window, { key: "F8" });
    expect(document.activeElement).toBe(regions[1]);
    const inSecond = regions[1].querySelector("[data-toast-id]")!.textContent;
    fireEvent.keyDown(window, { key: "Escape" });
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(regions[1].querySelector("[data-toast-id]")).toBeNull();
    expect(regions[0].textContent).not.toContain(inSecond);
    expect(regions[0].querySelector("[data-toast-id]")).not.toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it("leaves the toast of a region with Escape off when focus is in it", async () => {
    let page!: ReturnType<typeof useToast>;
    let local!: ReturnType<typeof useToast>;
    render(
      <ToastProvider>
        <Capture onMount={(a) => (page = a)} />
        <ToastProvider containerAriaLabel="No escape" closeOnEscape={false}>
          <Capture onMount={(a) => (local = a)} />
        </ToastProvider>
      </ToastProvider>,
    );
    await act(async () => {
      page.info("Page toast", { duration: Infinity });
      local.info("Local toast", { duration: Infinity });
    });
    const noEscape = screen.getByRole("region", { name: "No escape" });
    act(() => {
      noEscape.tabIndex = -1;
      noEscape.focus();
    });
    fireEvent.keyDown(window, { key: "Escape" });
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Local toast")).toBeInTheDocument();
    expect(screen.getByText("Page toast")).toBeInTheDocument();
  });
});

describe("Toast final-pass QA fixes", () => {
  const Capture = ({ onMount }: { onMount: (api: ReturnType<typeof useToast>) => void }) => {
    onMount(useToast());
    return null;
  };

  // TOAST-1: `max-w-md` caps the toast, so a token with no break point has to
  // break inside it rather than run under the close button and be clipped.
  it.each([false, true])("lets a long unbroken token wrap inside the toast (unstyled: %s)", async (unstyled) => {
    let api!: ReturnType<typeof useToast>;
    render(
      <ToastProvider unstyled={unstyled}>
        <Capture onMount={(a) => (api = a)} />
      </ToastProvider>,
    );
    const email = "a.really.long.email.address.for.testing.wrapping@subdomain.example-company.com";
    await act(async () => {
      api.success(`Subscribed ${email}`, { description: email, duration: Infinity });
      api.info("", { content: <span>{email}-content</span>, duration: Infinity });
    });
    for (const text of [`Subscribed ${email}`, email, `${email}-content`]) {
      const wrapper = screen.getByText(text).closest(".min-w-0");
      expect(wrapper).not.toBeNull();
      expect(wrapper!.className).toContain("wrap-anywhere");
    }
  });
});
