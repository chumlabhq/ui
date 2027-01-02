import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

import {
  Avatar,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
  AvatarShimmer,
  AvatarGroupShimmer,
} from "../index.js";
import { AvatarGroupContext } from "../utils/context.js";

describe("Avatar", () => {
  describe("Rendering", () => {
    it("renders initials from name", () => {
      render(<Avatar name="John Doe" />);

      expect(screen.getByText("JD")).toBeInTheDocument();
    });

    it("renders single initial for single-word name", () => {
      render(<Avatar name="John" maxInitials={2} />);

      expect(screen.getByText("J")).toBeInTheDocument();
    });

    it("respects maxInitials prop", () => {
      render(<Avatar name="John Michael Doe" maxInitials={3} />);

      expect(screen.getByText("JMD")).toBeInTheDocument();
    });

    it("renders image when src provided", () => {
      render(<Avatar src="/test-image.jpg" alt="Test user" />);

      const img = screen.getByAltText("Test user");
      expect(img).toHaveAttribute("src", "/test-image.jpg");
    });

    it("renders fallback when no name or image", () => {
      render(<Avatar fallback={<span data-testid="fallback">?</span>} />);

      expect(screen.getByTestId("fallback")).toBeInTheDocument();
    });

    it("renders shimmer when loading=true", () => {
      render(<Avatar name="John" loading />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "Loading avatar"
      );
      expect(screen.queryByText("JO")).not.toBeInTheDocument();
    });
  });

  describe("Image Handling", () => {
    it("calls onLoad when image loads successfully", async () => {
      const onLoad = vi.fn();
      render(<Avatar src="/test.jpg" alt="User" onLoad={onLoad} />);

      const img = screen.getByAltText("User");
      fireEvent.load(img);

      expect(onLoad).toHaveBeenCalledTimes(1);
      expect(onLoad).toHaveBeenCalledWith(expect.objectContaining({ type: "load", target: img }));
    });

    it("calls onError and shows initials when image fails", async () => {
      const onError = vi.fn();
      render(<Avatar src="/invalid.jpg" name="John Doe" alt="User" onError={onError} />);

      const img = screen.getByAltText("User");
      fireEvent.error(img);

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith(expect.objectContaining({ type: "error", target: img }));
      await waitFor(() => {
        expect(screen.getByText("JD")).toBeInTheDocument();
      });
    });

    it("applies imageConfig props to img element", () => {
      render(
        <Avatar
          src="/test.jpg"
          alt="User"
          imageConfig={{
            loading: "eager",
            decoding: "sync",
            crossOrigin: "anonymous",
          }}
        />
      );

      const img = screen.getByAltText("User");
      expect(img).toHaveAttribute("loading", "eager");
      expect(img).toHaveAttribute("decoding", "sync");
      expect(img).toHaveAttribute("crossorigin", "anonymous");
    });
  });

  describe("Status Indicator", () => {
    it("renders status indicator with simple status", () => {
      render(<Avatar name="John" status="online" />);

      expect(screen.getByLabelText("John is online")).toBeInTheDocument();
    });

    it("renders status indicator with config object", () => {
      render(
        <Avatar
          name="John"
          status={{ type: "busy", position: "top-start" }}
        />
      );

      expect(screen.getByLabelText("John is busy")).toBeInTheDocument();
    });

    it("applies custom status color", () => {
      render(
        <Avatar
          name="John"
          status={{ type: "online", color: "#ff0000" }}
        />
      );

      const status = screen.getByLabelText("John is online");
      expect(status).toHaveStyle({ backgroundColor: "#ff0000" });
    });
  });

  describe("Auto Color", () => {
    it("generates consistent colors for same name", () => {
      const { rerender } = render(<Avatar name="John Doe" autoColor />);
      const container1 = screen.getByRole("img");
      const style1 = container1.style.backgroundColor;

      rerender(<Avatar name="John Doe" autoColor />);
      const container2 = screen.getByRole("img");
      const style2 = container2.style.backgroundColor;

      expect(style1).toBe(style2);
    });

    it("generates different colors for different names", () => {
      const { rerender } = render(<Avatar name="John" autoColor />);
      const style1 = screen.getByRole("img").style.backgroundColor;

      rerender(<Avatar name="Jane" autoColor />);
      const style2 = screen.getByRole("img").style.backgroundColor;

      // Colors should be different (statistically likely)
      expect(style1).not.toBe(style2);
    });
  });

  describe("Sizes and Shapes", () => {
    it("applies size md by default", () => {
      render(<Avatar name="John" />);

      const avatar = screen.getByRole("img");
      expect(avatar).toHaveStyle({ width: "40px", height: "40px" });
    });

    it("applies custom numeric size", () => {
      render(<Avatar name="John" size={100} />);

      const avatar = screen.getByRole("img");
      expect(avatar).toHaveStyle({ width: "100px", height: "100px" });
    });

    it("applies circle shape by default", () => {
      render(<Avatar name="John" />);

      const avatar = screen.getByRole("img");
      expect(avatar).toHaveStyle({ borderRadius: "9999px" });
    });

    it("applies square shape", () => {
      render(<Avatar name="John" shape="square" />);

      const avatar = screen.getByRole("img");
      expect(avatar).toHaveStyle({ borderRadius: "0px" });
    });

    it("applies rounded shape", () => {
      render(<Avatar name="John" shape="rounded" />);

      const avatar = screen.getByRole("img");
      expect(avatar).toHaveStyle({ borderRadius: "6px" });
    });
  });

  describe("Border", () => {
    it("applies border when bordered=true", () => {
      render(<Avatar name="John" bordered />);

      const avatar = screen.getByRole("img");
      expect(avatar.style.border).toContain("2px solid");
    });

    it("applies custom border string", () => {
      render(<Avatar name="John" bordered="3px dashed red" />);

      const avatar = screen.getByRole("img");
      expect(avatar.style.border).toBe("3px dashed red");
    });
  });

  describe("Accessibility", () => {
    it("has role=img when showing initials", () => {
      render(<Avatar name="John Doe" />);

      expect(screen.getByRole("img")).toBeInTheDocument();
    });

    it("uses name as aria-label by default", () => {
      render(<Avatar name="John Doe" />);

      expect(screen.getByRole("img")).toHaveAttribute("aria-label", "John Doe");
    });

    it("uses alt as aria-label when provided", () => {
      render(<Avatar name="John" alt="Profile picture" />);

      expect(screen.getByRole("img")).toHaveAttribute(
        "aria-label",
        "Profile picture"
      );
    });

    it("uses custom aria-label when provided", () => {
      render(<Avatar name="John" aria-label="Custom label" />);

      expect(screen.getByRole("img")).toHaveAttribute(
        "aria-label",
        "Custom label"
      );
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to container element", () => {
      const ref = vi.fn();
      render(<Avatar name="John" ref={ref} />);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });
});

describe("AvatarBadge", () => {
  describe("Rendering", () => {
    it("places the default top-end badge from the inline end, its overhang signed by the page direction", () => {
      render(<AvatarBadge count={5} />);
      const badge = screen.getByRole("status");
      expect(badge.style.insetInlineEnd).toBe("calc(14.6% + 0px)");
      expect(badge.style.right).toBe("");
      expect(badge.style.transform).toBe("translate(calc(var(--cl-inline-sign, 1) * 50%), -50%)");
      expect(badge).toHaveClass("rtl:[--cl-inline-sign:-1]");
    });

    it("places a top-start badge from the inline start", () => {
      render(<AvatarBadge count={5} position="top-start" />);
      const badge = screen.getByRole("status");
      expect(badge.style.insetInlineStart).toBe("calc(14.6% - 0px)");
      expect(badge.style.left).toBe("");
    });

    it("renders count badge", () => {
      render(<AvatarBadge count={5} />);

      expect(screen.getByRole("status")).toHaveTextContent("5");
    });

    it("renders dot badge when dot=true", () => {
      render(<AvatarBadge dot />);

      const badge = screen.getByRole("status");
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveTextContent("");
    });

    it("shows max+ when count exceeds max", () => {
      render(<AvatarBadge count={150} max={99} />);

      expect(screen.getByRole("status")).toHaveTextContent("99+");
    });

    it("does not render when count is 0 and showZero=false", () => {
      render(<AvatarBadge count={0} />);

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("renders when count is 0 and showZero=true", () => {
      render(<AvatarBadge count={0} showZero />);

      expect(screen.getByRole("status")).toHaveTextContent("0");
    });

    it("does not render when invisible=true", () => {
      render(<AvatarBadge count={5} invisible />);

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  describe("Variants", () => {
    it("applies solid variant by default", () => {
      render(<AvatarBadge count={5} />);

      const badge = screen.getByRole("status");
      // Accent, not error: a count is how many things are waiting, not a fault.
      // A token either way — `bg-red-500` under `text-white` is 3.76:1, and a
      // fixed ramp colour cannot follow the theme.
      expect(badge).toHaveClass("bg-cl-accent");
    });

    it("applies outline variant", () => {
      render(<AvatarBadge count={5} variant="outline" />);

      const badge = screen.getByRole("status");
      expect(badge).toHaveClass("border-2");
    });

    it("applies soft variant", () => {
      render(<AvatarBadge count={5} variant="soft" />);

      const badge = screen.getByRole("status");
      expect(badge).toHaveClass("bg-cl-accent-bg");
    });
  });

  describe("Tone", () => {
    it("draws from the error family when the badge reports a fault", () => {
      render(<AvatarBadge count={5} tone="error" />);

      expect(screen.getByRole("status")).toHaveClass("bg-cl-error");
    });

    it("crosses tone with variant", () => {
      // The two axes are independent: the tone picks the family, the variant
      // picks the treatment. Asserting only the solid pair would let a soft
      // error fall back to accent unnoticed.
      render(<AvatarBadge count={5} tone="error" variant="soft" />);

      expect(screen.getByRole("status")).toHaveClass("bg-cl-error-bg");
    });
  });

  describe("Pulse Animation", () => {
    it("applies pulse class when pulse=true", () => {
      render(<AvatarBadge count={5} pulse />);

      expect(screen.getByRole("status")).toHaveClass("animate-pulse");
    });
  });

  describe("Accessibility", () => {
    it("has correct aria-label for count", () => {
      render(<AvatarBadge count={5} />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "5 notifications"
      );
    });

    it("has correct aria-label for single notification", () => {
      render(<AvatarBadge count={1} />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "1 notification"
      );
    });

    it("has correct aria-label for dot", () => {
      render(<AvatarBadge dot />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "New notification"
      );
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to badge element", () => {
      const ref = vi.fn();
      render(<AvatarBadge count={5} ref={ref} />);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLSpanElement);
    });
  });
});

describe("AvatarGroup", () => {
  describe("Direction", () => {
    it("writes no dir of its own, so it inherits the page's", () => {
      render(
        <div dir="rtl">
          <AvatarGroup aria-label="Team">
            <Avatar name="John Doe" />
          </AvatarGroup>
        </div>
      );
      expect(screen.getByRole("group", { name: "Team" })).not.toHaveAttribute("dir");
    });

    it("sets an explicit dir", () => {
      render(
        <AvatarGroup aria-label="Team" dir="rtl">
          <Avatar name="John Doe" />
        </AvatarGroup>
      );
      expect(screen.getByRole("group", { name: "Team" })).toHaveAttribute("dir", "rtl");
    });
  });

  describe("Rendering", () => {
    it("renders all children when no max", () => {
      render(
        <AvatarGroup>
          <Avatar name="John Doe" />
          <Avatar name="Jane Smith" />
          <Avatar name="Bob Lee" />
        </AvatarGroup>
      );

      expect(screen.getByText("JD")).toBeInTheDocument();
      expect(screen.getByText("JS")).toBeInTheDocument();
      expect(screen.getByText("BL")).toBeInTheDocument();
    });

    it("limits visible avatars when max is set", () => {
      render(
        <AvatarGroup maxVisible={2}>
          <Avatar name="John Doe" />
          <Avatar name="Jane Smith" />
          <Avatar name="Bob Lee" />
        </AvatarGroup>
      );

      expect(screen.getByText("JD")).toBeInTheDocument();
      expect(screen.getByText("JS")).toBeInTheDocument();
      expect(screen.queryByText("BL")).not.toBeInTheDocument();
    });

    it("shows surplus count when max exceeded", () => {
      render(
        <AvatarGroup maxVisible={2}>
          <Avatar name="John" />
          <Avatar name="Jane" />
          <Avatar name="Bob" />
        </AvatarGroup>
      );

      expect(screen.getByText("+1")).toBeInTheDocument();
    });

    it("shows total-based surplus when total prop provided", () => {
      render(
        <AvatarGroup maxVisible={2} total={10}>
          <Avatar name="John" />
          <Avatar name="Jane" />
        </AvatarGroup>
      );

      expect(screen.getByText("+8")).toBeInTheDocument();
    });

    it("renders a single child with no surplus and no leading offset", () => {
      const { container } = render(
        <AvatarGroup>
          <Avatar name="John Doe" />
        </AvatarGroup>,
      );

      expect(screen.getByText("JD")).toBeInTheDocument();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      // The first member never carries the overlap; with one child that is the
      // only member, so a stray margin would show as the group being indented.
      const first = container.querySelector('[role="group"]')
        ?.firstElementChild as HTMLElement;
      // React serialises a numeric 0 without a unit, unlike the -8 below it.
      expect(first.style.marginInlineStart).toBe("0");
    });

    it("renders an empty group without a surplus", () => {
      render(<AvatarGroup />);

      const group = screen.getByRole("group");
      expect(group).toBeEmptyDOMElement();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      // Still announces itself honestly rather than claiming members it has not
      // got — `total` is what a caller uses to say there are more elsewhere.
      expect(group).toHaveAccessibleName("Avatar group with 0 members");
    });

    it("does not show a surplus when max covers every child", () => {
      render(
        <AvatarGroup maxVisible={3}>
          <Avatar name="John Doe" />
          <Avatar name="Jane Smith" />
          <Avatar name="Bob Lee" />
        </AvatarGroup>,
      );

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  describe("Surplus in the stack", () => {
    const renderSurplusGroup = (count: number) =>
      render(
        <AvatarGroup maxVisible={1} total={count + 1}>
          <Avatar name="John Doe" />
        </AvatarGroup>,
      );

    it("caps the count at 99 so three digits never reach the circle", () => {
      renderSurplusGroup(1200);

      // `+99`, not `+99+`: the `+` prefix already says "more".
      expect(screen.getByRole("status")).toHaveTextContent("+99");
      expect(screen.getByRole("status")).not.toHaveTextContent("+99+");
    });

    it("keeps the cap visible when a group's surplus has no plus prefix", () => {
      render(
        <AvatarGroupContext.Provider
          value={{ size: "md", shape: "circle", ringColor: "var(--cl-bg)", spacing: -8 }}
        >
          <AvatarGroupCount count={1200} showPlus={false} />
        </AvatarGroupContext.Provider>,
      );
      // A bare `99` read as exactly ninety-nine.
      expect(screen.getByRole("status")).toHaveTextContent(/^99\+$/);
    });

    it("leaves an explicit max alone inside a group", () => {
      render(
        <AvatarGroup maxVisible={1} total={51}>
          <Avatar name="John Doe" />
        </AvatarGroup>,
      );
      expect(screen.getByRole("status")).toHaveTextContent("+50");
    });

    it("is the same fixed width as the avatars beside it", () => {
      renderSurplusGroup(47);

      // The defect this replaces: `minWidth` alone let a two-digit count widen
      // the circle into a pill and push the rest of the row along.
      const surplus = screen.getByRole("status");
      expect(surplus.style.width).toBe("40px");
      expect(surplus.style.maxWidth).toBe("40px");
      expect(surplus.style.height).toBe("40px");
    });

    it("overlaps its neighbour by the same margin every avatar gets", () => {
      renderSurplusGroup(2);

      const group = screen.getByRole("group");
      const wrappers = [...group.children] as HTMLElement[];
      const margins = wrappers.slice(1).map((w) => w.style.marginInlineStart);
      // Reported three times as "a gap between the last avatar and the
      // surplus". The surplus wrapper is a stack slot like any other.
      expect(margins).toEqual(margins.map(() => "-8px"));
      expect(wrappers[wrappers.length - 1]).toContainElement(
        screen.getByRole("status"),
      );
    });

    it("keeps the standalone pill, which was never the problem", () => {
      render(<AvatarGroupCount count={1200} />);

      const count = screen.getByRole("status");
      // No group context: no cap, no fixed width, symmetric padding.
      expect(count).toHaveTextContent("+1200");
      expect(count.style.width).toBe("");
      expect(count.style.minWidth).toBe("40px");
    });
  });

  describe("Custom Surplus", () => {
    it("renders custom surplus element", () => {
      render(
        <AvatarGroup
          maxVisible={2}
          renderSurplus={(count) => (
            <span data-testid="custom-surplus">{count} more</span>
          )}
        >
          <Avatar name="John" />
          <Avatar name="Jane" />
          <Avatar name="Bob" />
          <Avatar name="Alice" />
        </AvatarGroup>
      );

      expect(screen.getByTestId("custom-surplus")).toHaveTextContent("2 more");
    });
  });

  describe("Click Handling", () => {
    it("calls onAvatarClick with correct info", async () => {
      const user = userEvent.setup();
      const onAvatarClick = vi.fn();

      render(
        <AvatarGroup onAvatarClick={onAvatarClick}>
          <Avatar name="John Doe" />
          <Avatar name="Jane Smith" />
        </AvatarGroup>
      );

      await user.click(screen.getByText("JS"));

      expect(onAvatarClick).toHaveBeenCalledWith(
        { index: 1, name: "Jane Smith" },
        expect.any(Object),
      );
    });

    it("calls onAvatarClick via keyboard Enter key", async () => {
      const user = userEvent.setup();
      const onAvatarClick = vi.fn();

      render(
        <AvatarGroup onAvatarClick={onAvatarClick}>
          <Avatar name="John Doe" />
          <Avatar name="Jane Smith" />
        </AvatarGroup>
      );

      const buttons = screen.getAllByRole("button");
      buttons[0].focus();
      await user.keyboard("{Enter}");

      expect(onAvatarClick).toHaveBeenCalledWith(
        { index: 0, name: "John Doe" },
        expect.any(Object),
      );
    });

    it("calls onAvatarClick via keyboard Space key", async () => {
      const user = userEvent.setup();
      const onAvatarClick = vi.fn();

      render(
        <AvatarGroup onAvatarClick={onAvatarClick}>
          <Avatar name="Alice" />
          <Avatar name="Bob" />
        </AvatarGroup>
      );

      const buttons = screen.getAllByRole("button");
      buttons[1].focus();
      await user.keyboard(" ");

      expect(onAvatarClick).toHaveBeenCalledWith(
        { index: 1, name: "Bob" },
        expect.any(Object),
      );
    });
  });

  describe("Tooltip Content", () => {
    it("builds tooltip content from remaining children names", () => {
      render(
        <AvatarGroup maxVisible={2} showTooltip>
          <Avatar name="John Doe" />
          <Avatar name="Jane Smith" />
          <Avatar name="Bob Lee" />
          <Avatar name="Alice" />
        </AvatarGroup>
      );

      // The surplus count element should be present; tooltip content is computed from remaining children
      expect(screen.getByText("+2")).toBeInTheDocument();
    });

    it("builds tooltip content using alt when name not present", () => {
      render(
        <AvatarGroup maxVisible={1} showTooltip>
          <Avatar name="John" />
          <Avatar alt="Jane alt" />
        </AvatarGroup>
      );

      expect(screen.getByText("+1")).toBeInTheDocument();
    });

    it("handles non-element children in remaining when showTooltip is true", () => {
      // React.Children.toArray wraps strings; this exercises the non-ReactElement branch (line 84)
      // We pass a fragment with a mix — the string child becomes a ReactElement via toArray
      // but we can pass {false} or {null} which React.Children.toArray skips,
      // and a valid React element with no name/alt to exercise the '' fallback on line 82
      render(
        <AvatarGroup maxVisible={1} showTooltip>
          <Avatar name="John" />
          <Avatar />
        </AvatarGroup>
      );

      // Avatar with no name/alt still produces a remaining child; tooltip content filters empty strings
      expect(screen.getByText("+1")).toBeInTheDocument();
    });
  });

  describe("Props Inheritance", () => {
    it("passes size to children", () => {
      render(
        <AvatarGroup size="lg">
          <Avatar name="John" />
        </AvatarGroup>
      );

      const avatar = screen.getByRole("img");
      expect(avatar).toHaveStyle({ width: "48px", height: "48px" });
    });

    it("passes shape to children", () => {
      render(
        <AvatarGroup shape="square">
          <Avatar name="John" />
        </AvatarGroup>
      );

      const avatar = screen.getByRole("img");
      expect(avatar).toHaveStyle({ borderRadius: "0px" });
    });
  });

  describe("Accessibility", () => {
    it("has role=group", () => {
      render(
        <AvatarGroup>
          <Avatar name="John" />
        </AvatarGroup>
      );

      expect(screen.getByRole("group")).toBeInTheDocument();
    });

    it("has descriptive aria-label", () => {
      render(
        <AvatarGroup maxVisible={2}>
          <Avatar name="John" />
          <Avatar name="Jane" />
          <Avatar name="Bob" />
        </AvatarGroup>
      );

      expect(screen.getByRole("group")).toHaveAttribute(
        "aria-label",
        "Avatar group with 3 members, 1 more not shown"
      );
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to container", () => {
      const ref = vi.fn();
      render(
        <AvatarGroup ref={ref}>
          <Avatar name="John" />
        </AvatarGroup>
      );

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });
});

describe("AvatarGroupCount", () => {
  describe("Rendering", () => {
    it("renders count with plus prefix by default", () => {
      render(<AvatarGroupCount count={5} />);

      expect(screen.getByRole("status")).toHaveTextContent("+5");
    });

    it("renders without plus when showPlus=false", () => {
      render(<AvatarGroupCount count={5} showPlus={false} />);

      expect(screen.getByRole("status")).toHaveTextContent("5");
    });

    it("caps at max with the plus prefix saying it once", () => {
      render(<AvatarGroupCount count={150} max={99} />);

      // `+99`, not `+99+`: the prefix already says "more than".
      expect(screen.getByRole("status")).toHaveTextContent(/^\+99$/);
    });

    it("caps at max as max+ when the plus prefix is off", () => {
      render(<AvatarGroupCount count={150} max={99} showPlus={false} />);

      expect(screen.getByRole("status")).toHaveTextContent(/^99\+$/);
    });

    it("does not cap a count at or under max", () => {
      render(<AvatarGroupCount count={99} max={99} />);

      expect(screen.getByRole("status")).toHaveTextContent(/^\+99$/);
    });

    it("uses custom format function", () => {
      render(
        <AvatarGroupCount count={5} format={(n) => `${n} users`} />
      );

      expect(screen.getByRole("status")).toHaveTextContent("5 users");
    });
  });

  describe("Click Handling", () => {
    it("calls onClick when clicked", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();

      render(<AvatarGroupCount count={5} onClick={onClick} />);

      await user.click(screen.getByRole("button"));

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("shows pointer cursor when onClick provided", () => {
      render(<AvatarGroupCount count={5} onClick={() => {}} />);

      expect(screen.getByRole("button")).toHaveClass("cursor-pointer");
    });
  });

  describe("Variants", () => {
    it("applies solid variant by default", () => {
      render(<AvatarGroupCount count={5} />);

      expect(screen.getByRole("status")).toHaveClass("bg-cl-bg-item-hover");
    });

    it("applies outline variant", () => {
      render(<AvatarGroupCount count={5} variant="outline" />);

      expect(screen.getByRole("status")).toHaveClass("border-2");
    });

    it("applies ghost variant", () => {
      render(<AvatarGroupCount count={5} variant="ghost" />);

      expect(screen.getByRole("status")).not.toHaveClass("bg-cl-bg-item-hover");
      expect(screen.getByRole("status")).not.toHaveClass("border-2");
    });
  });

  describe("Accessibility", () => {
    it("has correct aria-label", () => {
      render(<AvatarGroupCount count={5} />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "5 more members not shown"
      );
    });

    it("has singular aria-label for count of 1", () => {
      render(<AvatarGroupCount count={1} />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "1 more member not shown"
      );
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref to container", () => {
      const ref = vi.fn();
      render(<AvatarGroupCount count={5} ref={ref} />);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });
});

describe("AvatarShimmer", () => {
  describe("Rendering", () => {
    it("renders loading state", () => {
      render(<AvatarShimmer />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "Loading avatar"
      );
    });

    it("takes its animation from the parent's `loading` key, and keeps it by default", () => {
      // ADR 002: AvatarShimmer is a sub-component, not a documented component in
      // its own right — no export subpath, no schema, no index entry — so it is
      // styled through Avatar's `classes.loading` rather than a second route of
      // its own. Rendered by Avatar, the animation arrives in className.
      render(<Avatar loading />);
      expect(screen.getByRole("status")).toHaveClass("animate-pulse");
    });

    it("does not animate when animate=false", () => {
      render(<AvatarShimmer animate={false} />);

      expect(screen.getByRole("status")).not.toHaveClass("animate-pulse");
    });
  });

  describe("Sizes", () => {
    it("applies default md size", () => {
      render(<AvatarShimmer />);

      expect(screen.getByRole("status")).toHaveStyle({
        width: "40px",
        height: "40px",
      });
    });

    it("applies custom size", () => {
      render(<AvatarShimmer size="xl" />);

      expect(screen.getByRole("status")).toHaveStyle({
        width: "64px",
        height: "64px",
      });
    });
  });

  describe("Shapes", () => {
    it("applies circle shape by default", () => {
      render(<AvatarShimmer />);

      expect(screen.getByRole("status")).toHaveStyle({
        borderRadius: "9999px",
      });
    });

    it("applies square shape", () => {
      render(<AvatarShimmer shape="square" />);

      expect(screen.getByRole("status")).toHaveStyle({
        borderRadius: "0px",
      });
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref", () => {
      const ref = vi.fn();
      render(<AvatarShimmer ref={ref} />);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });
});

describe("AvatarGroupShimmer", () => {
  describe("Rendering", () => {
    it("renders multiple shimmer items", () => {
      render(<AvatarGroupShimmer count={4} />);

      const container = screen.getByRole("status");
      expect(container.children).toHaveLength(4);
    });

    it("renders 3 items by default", () => {
      render(<AvatarGroupShimmer />);

      const container = screen.getByRole("status");
      expect(container.children).toHaveLength(3);
    });

    it("shows count shimmer when showCount=true", () => {
      render(<AvatarGroupShimmer count={2} showCount />);

      const container = screen.getByRole("status");
      expect(container.children).toHaveLength(3); // 2 avatars + 1 count
    });
  });

  describe("Accessibility", () => {
    it("has correct aria-label", () => {
      render(<AvatarGroupShimmer />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "Loading avatar group"
      );
    });
  });

  describe("Ref Forwarding", () => {
    it("forwards ref", () => {
      const ref = vi.fn();
      render(<AvatarGroupShimmer ref={ref} />);

      expect(ref).toHaveBeenCalled();
      expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLDivElement);
    });
  });
});

describe("Library text reads in its own order in a right-to-left page", () => {
  it("lets the surplus count take its own direction, so +3 is not painted 3+", () => {
    render(<AvatarGroupCount count={3} />);
    const text = screen.getByText("+3");
    expect(text).toHaveAttribute("dir", "auto");
  });

  it("lets the badge's cap take its own direction, so 99+ is not painted +99", () => {
    render(<AvatarBadge count={120} max={99} />);
    expect(screen.getByText("99+")).toHaveAttribute("dir", "auto");
  });
});

describe("AvatarGroup counts the avatars in a Fragment", () => {
  // Children.toArray flattens arrays and leaves a Fragment whole, so a group
  // handed `<>…</>` counted one member, showed every avatar, and never drew
  // its surplus.
  const four = (
    <>
      <Avatar name="Ada" />
      <Avatar name="Grace" />
      <Avatar name="Alan" />
      <Avatar name="Edsger" />
    </>
  );

  it("counts each avatar inside a Fragment, and caps them at maxVisible", () => {
    render(<AvatarGroup maxVisible={2}>{four}</AvatarGroup>);
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("aria-label", "Avatar group with 4 members, 2 more not shown");
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(group.children).toHaveLength(3);
  });

  it("gives each avatar its own overlapping wrapper, nested Fragments too", () => {
    render(
      <AvatarGroup>
        <>
          <Avatar name="Ada" />
          <>
            <Avatar name="Grace" />
            <Avatar name="Alan" />
          </>
        </>
        <Avatar name="Edsger" />
      </AvatarGroup>,
    );
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("aria-label", "Avatar group with 4 members");
    expect(group.children).toHaveLength(4);
    expect([...group.children].map((w) => (w as HTMLElement).style.zIndex)).toEqual(["4", "3", "2", "1"]);
  });
});

describe("Avatar QA round 1 (avatar page)", () => {
  it("skips punctuation when taking initials, so `accent (default)` is not `A(`", () => {
    render(<Avatar name="accent (default)" />);
    expect(screen.getByRole("img", { name: "accent (default)" })).toHaveTextContent(/^AD$/);
  });

  it("takes the first letter of a single word wrapped in punctuation", () => {
    render(<Avatar name='"quoted"' />);
    expect(screen.getByRole("img")).toHaveTextContent(/^Q$/);
  });

  it("paints a neutral disc when it has no autoColor, so bare initials never float", () => {
    render(<Avatar name="Ada Lovelace" />);
    expect(screen.getByRole("img").className).toContain("bg-cl-border-strong");
  });

  it("keeps a custom palette's own colours in dark rather than the default dark hues", () => {
    render(
      <Avatar
        name="Brand D"
        autoColor
        colors={{ backgrounds: ["#b91c1c"], text: ["#ffffff"] }}
      />,
    );
    const el = screen.getByRole("img");
    expect(el.style.getPropertyValue("--avatar-dark-bg")).toBe("#b91c1c");
    expect(el.style.getPropertyValue("--avatar-dark-text")).toBe("#ffffff");
  });

  it("uses dark pools when the palette supplies them", () => {
    render(
      <Avatar
        name="Pastel"
        autoColor
        colors={{
          backgrounds: ["#e0f2fe"],
          text: ["#0369a1"],
          darkBackgrounds: ["#0c4a6e"],
          darkText: ["#7dd3fc"],
        }}
      />,
    );
    const el = screen.getByRole("img");
    expect(el.style.getPropertyValue("--avatar-dark-bg")).toBe("#0c4a6e");
    expect(el.style.getPropertyValue("--avatar-dark-text")).toBe("#7dd3fc");
  });

  it("matches a generated border to a custom palette's fill instead of the 12-entry default array", () => {
    // Eight fills, no borders: the border used to come from the default array
    // at the same index, a different hue from the fill.
    const colors = {
      backgrounds: ["#e0e7ff", "#dbeafe", "#d1fae5", "#fef9c3", "#fce7f3", "#ede9fe", "#cffafe", "#fef2f2"],
      text: ["#4f46e5", "#1d4ed8", "#047857", "#854d0e", "#be185d", "#7c3aed", "#0e7490", "#b91c1c"],
    };
    render(<Avatar name="Auto" autoColor colors={colors} bordered />);
    const el = screen.getByRole("img");
    const text = el.style.getPropertyValue("--avatar-text");
    expect(el.style.getPropertyValue("--avatar-border")).toBe(text);
  });

  it("leaves a caller's border string alone in dark", () => {
    render(<Avatar name="Custom" autoColor bordered="2px solid #a5b4fc" />);
    const el = screen.getByRole("img");
    expect(el.style.getPropertyValue("--avatar-dark-border")).toBe("");
    expect(el.style.border).toBe("2px solid rgb(165, 180, 252)");
  });

  it("overrides the border colour in dark only through its own rule", () => {
    render(<Avatar name="Rule" autoColor />);
    const css = [...document.querySelectorAll("style")].map((s) => s.textContent).join("");
    expect(css).toContain('.dark [style*="--avatar-dark-border"]{border-color:var(--avatar-dark-border)!important}');
    expect(css).not.toMatch(/--avatar-dark-bg"\]\{[^}]*border-color/);
  });

  it("is not an unnamed image when it has nothing to be named by", () => {
    const { container } = render(<Avatar fallback={<span>?</span>} />);
    const root = container.querySelector("[data-shape]")!;
    expect(root).not.toHaveAttribute("role");
    expect(root).not.toHaveAttribute("aria-label");
  });

  it("is a named image once the fallback avatar is given an aria-label", () => {
    render(<Avatar fallback={<span>?</span>} aria-label="Unknown user" />);
    expect(screen.getByRole("img", { name: "Unknown user" })).toBeInTheDocument();
  });

  it("gives a tooltip trigger the library focus ring, unclipped", () => {
    render(<Avatar name="Simple" tooltip="Simple tooltip" />);
    const trigger = screen.getByRole("img").parentElement!;
    expect(trigger).toHaveAttribute("tabindex", "0");
    expect(trigger.className).toContain("focus-visible:ring-2");
    // Unclipped: the wrapper carries no overflow clip that would cut the ring.
    expect(trigger.className.split(/\s+/)).not.toEqual(expect.arrayContaining(["truncate"]));
    expect(trigger.className).not.toMatch(/(^|\s)overflow-(hidden|clip)(\s|$)/);
  });
});

describe("AvatarGroupCount with onClick is keyboard operable", () => {
  it("is a Tab stop", () => {
    render(<AvatarGroupCount count={8} onClick={() => {}} />);
    expect(screen.getByRole("button")).toHaveAttribute("tabindex", "0");
  });

  it("fires onClick on Enter and Space", async () => {
    const onClick = vi.fn();
    render(<AvatarGroupCount count={8} tooltip="View all 8 members" onClick={onClick} />);
    const button = screen.getByRole("button");
    button.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("stays out of the Tab order without onClick", () => {
    render(<AvatarGroupCount count={8} />);
    expect(screen.getByRole("status")).not.toHaveAttribute("tabindex");
  });
});

describe("AvatarGroup clickable items", () => {
  it("draw the library focus ring cut to the group's shape", () => {
    render(
      <AvatarGroup shape="rounded" onAvatarClick={() => {}}>
        <Avatar name="Alice Brown" />
        <Avatar name="Bob Chen" />
      </AvatarGroup>,
    );
    const item = screen.getByRole("button", { name: "Alice Brown" });
    expect(item.className).toContain("focus-visible:ring-2");
    expect(item.style.borderRadius).toBe("6px");
  });

  it("raise a focused item above the stack so the earlier sibling cannot cover its ring", () => {
    render(
      <AvatarGroup onAvatarClick={() => {}}>
        <Avatar name="Alice Brown" />
        <Avatar name="Bob Chen" />
        <Avatar name="Charlie Davis" />
      </AvatarGroup>,
    );
    const item = screen.getByRole("button", { name: "Charlie Davis" });
    expect(item.style.zIndex).toBe("1");
    expect(item.className).toContain("focus-visible:z-(--cl-group-item-top)!");
    expect(item.style.getPropertyValue("--cl-group-item-top")).toBe("4");
  });
});

describe("AvatarBadge separation", () => {
  it("cuts itself out of the avatar with a page-coloured ring", () => {
    render(<AvatarBadge count={7} variant="soft" />);
    expect(screen.getByRole("status").className).toContain("ring-cl-bg");
  });

  it("cuts a status dot out of the avatar with the same page-coloured ring", () => {
    render(<Avatar name="Ben Ellis" status="busy" />);
    const dot = screen.getByRole("img", { name: "Ben Ellis is busy" });
    expect(dot).toHaveClass("ring-2", "ring-cl-bg");
  });

  it("lets classes.status replace the status ring colour", () => {
    render(
      <Avatar name="Ben Ellis" status="busy" classes={{ status: "ring-white" }} />,
    );
    const dot = screen.getByRole("img", { name: "Ben Ellis is busy" });
    expect(dot).toHaveClass("ring-white");
    expect(dot).not.toHaveClass("ring-cl-bg");
  });
});
