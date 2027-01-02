import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

import {
  CountryFlag,
  CountryFlagGroup,
  CountryFlagGroupCount,
  CountryFlagShimmer,
  CountryFlagGroupShimmer,
} from "../index.js";

describe("CountryFlag", () => {
  describe("Rendering", () => {
    it("builds the src from basePath when one is supplied", () => {
      render(<CountryFlag code="us" basePath="https://cdn.example.com/flags" />);

      const img = screen.getByRole("img").querySelector("img");
      expect(img).toHaveAttribute("src", "https://cdn.example.com/flags/us.svg");
    });

    it("normalises uppercase codes to lowercase in the src URL", () => {
      render(<CountryFlag code="GB" basePath="/flags" />);

      const img = screen.getByRole("img").querySelector("img");
      expect(img).toHaveAttribute("src", "/flags/gb.svg");
    });

    it("resolves the packaged flag without any network request by default", async () => {
      render(<CountryFlag code="us" />);

      const img = screen.getByRole("img").querySelector("img")!;
      // No src at all until the chunk lands - never a URL.
      expect(img.getAttribute("src")).toBeNull();

      await waitFor(() => {
        expect(img.getAttribute("src")).toMatch(/^data:image\/svg\+xml,/);
      });
      expect(img.getAttribute("src")).not.toMatch(/^https?:/);
    });

    it("resolves an unknown code to a src that fails, so the fallback path runs", async () => {
      render(<CountryFlag code="zz" fallback={<span>none</span>} />);

      const img = screen.getByRole("img").querySelector("img")!;
      await waitFor(() => expect(img.getAttribute("src")).toBe("data:,"));

      fireEvent.error(img);
      expect(screen.getByText("none")).toBeInTheDocument();
    });

    it("applies custom pixel size via number prop", () => {
      render(<CountryFlag code="us" size={48} />);

      const wrapper = screen.getByRole("img");
      expect(wrapper).toHaveStyle({ width: "48px", height: "36px" });
    });

    it("applies a named size preset", () => {
      render(<CountryFlag code="us" size="xl" />);

      const wrapper = screen.getByRole("img");
      // xl = 32px width, 24px height (32 * 0.75)
      expect(wrapper).toHaveStyle({ width: "32px", height: "24px" });
    });

    it("supports a custom aspect ratio", () => {
      render(<CountryFlag code="ch" size={40} aspectRatio={1} />);

      const wrapper = screen.getByRole("img");
      expect(wrapper).toHaveStyle({ width: "40px", height: "40px" });
    });

    it("renders nothing visible when code is empty", () => {
      render(<CountryFlag code="" />);

      const wrapper = screen.getByRole("img");
      expect(wrapper.querySelector("img")).not.toBeInTheDocument();
    });

    it("renders custom fallback when image fails to load", () => {
      render(
        <CountryFlag
          code="xx"
          fallback={<span data-testid="fallback">?</span>}
        />,
      );

      const img = screen.getByRole("img").querySelector("img")!;
      fireEvent.error(img);

      expect(screen.getByTestId("fallback")).toBeInTheDocument();
    });

    it("renders nothing when image fails and no fallback is provided", () => {
      render(<CountryFlag code="xx" />);

      const img = screen.getByRole("img").querySelector("img")!;
      fireEvent.error(img);

      expect(screen.getByRole("img").querySelector("img")).not.toBeInTheDocument();
      expect(screen.getByRole("img").children).toHaveLength(0);
    });

    it("forwards ref to the outer span", () => {
      const ref = vi.fn();
      render(<CountryFlag code="us" ref={ref} />);

      expect(ref).toHaveBeenCalledWith(expect.any(HTMLSpanElement));
    });

    it("spreads additional HTML attributes onto the wrapper", () => {
      render(<CountryFlag code="us" data-testid="flag" />);

      expect(screen.getByTestId("flag")).toBeInTheDocument();
    });
  });

  describe("Image lifecycle", () => {
    it("calls onLoad with the native event when the image loads", () => {
      const onLoad = vi.fn();
      render(<CountryFlag code="us" onLoad={onLoad} />);

      const img = screen.getByRole("img").querySelector("img")!;
      fireEvent.load(img);

      expect(onLoad).toHaveBeenCalledTimes(1);
      expect(onLoad).toHaveBeenCalledWith(expect.objectContaining({ type: "load" }));
    });

    it("calls onError with the native event when the image fails", () => {
      const onError = vi.fn();
      render(<CountryFlag code="xx" onError={onError} />);

      const img = screen.getByRole("img").querySelector("img")!;
      fireEvent.error(img);

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith(expect.objectContaining({ type: "error" }));
    });

    it("exposes data-loading attribute while the image is loading", () => {
      render(<CountryFlag code="us" />);

      const wrapper = screen.getByRole("img");
      expect(wrapper).toHaveAttribute("data-loading", "true");
    });

    it("removes data-loading after the image loads", () => {
      render(<CountryFlag code="us" />);

      const wrapper = screen.getByRole("img");
      const img = wrapper.querySelector("img")!;
      fireEvent.load(img);

      expect(wrapper).not.toHaveAttribute("data-loading");
    });

    it("resets error state when code prop changes", () => {
      const { rerender } = render(<CountryFlag code="xx" basePath="/flags" />);

      const img1 = screen.getByRole("img").querySelector("img")!;
      fireEvent.error(img1);

      rerender(<CountryFlag code="us" basePath="/flags" />);

      const img2 = screen.getByRole("img").querySelector("img");
      expect(img2).toBeInTheDocument();
      expect(img2).toHaveAttribute("src", "/flags/us.svg");
    });
  });

  describe("Accessibility", () => {
    it("sets role=img on the wrapper", () => {
      render(<CountryFlag code="us" />);

      expect(screen.getByRole("img")).toBeInTheDocument();
    });

    it("generates an aria-label from the country code when no alt is provided", () => {
      render(<CountryFlag code="de" />);

      expect(screen.getByRole("img")).toHaveAttribute("aria-label", "DE flag");
    });

    it("names a flag with no code \"Unknown flag\" rather than \" flag\"", () => {
      render(<CountryFlag code="" />);

      expect(screen.getByRole("img")).toHaveAttribute("aria-label", "Unknown flag");
    });

    it("still prefers alt for a flag with no code", () => {
      render(<CountryFlag code="" alt="No country selected" />);

      expect(screen.getByRole("img")).toHaveAttribute("aria-label", "No country selected");
    });

    it("gives a tooltip flag's trigger the library focus ring, unclipped", () => {
      render(<CountryFlag code="us" tooltip="United States" />);

      const trigger = screen.getByRole("img").parentElement!;
      expect(trigger).toHaveAttribute("tabindex", "0");
      expect(trigger.className).toContain("focus-visible:ring-cl-accent");
      expect(trigger.className).toContain("focus-visible:outline-none");
      // The ring is offset 2px from a 3px-cornered tile: square corners looked unfinished.
      expect(trigger.className).toContain("focus-visible:rounded-[5px]");
      // Unclipped: the wrapper carries no overflow clip, in class or style.
      expect(trigger.className.split(/\s+/)).not.toEqual(expect.arrayContaining(["truncate"]));
      expect(trigger.className).not.toMatch(/(^|\s)overflow-(hidden|clip)(\s|$)/);
      expect(trigger.style.overflow).toBe("");
    });

    it("leaves an unstyled tooltip flag's trigger without the ring", () => {
      render(<CountryFlag code="us" tooltip="United States" unstyled />);

      expect(screen.getByRole("img").parentElement!.className).not.toContain("focus-visible:ring");
    });

    it("uses the alt prop as aria-label when provided", () => {
      render(<CountryFlag code="de" alt="Germany" />);

      expect(screen.getByRole("img")).toHaveAttribute("aria-label", "Germany");
    });

    it("marks the inner img as aria-hidden", () => {
      // Was `not.toHaveAttribute` — asserting the defect. The wrapper carries
      // role="img" and the accessible name, so the inner image must be taken
      // out of the tree or it is announced twice (axe: image-redundant-alt /
      // the E2E-INVENTORY.md CountryFlag finding).
      render(<CountryFlag code="us" />);

      const img = screen.getByRole("img").querySelector("img")!;
      expect(img).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("Loading prop", () => {
    it("renders shimmer placeholder when loading=true", () => {
      render(<CountryFlag code="us" loading />);

      expect(screen.getByRole("status")).toHaveAttribute(
        "aria-label",
        "Loading flag",
      );
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });

    it("renders the flag normally when loading=false", () => {
      render(<CountryFlag code="us" loading={false} />);

      expect(screen.getByRole("img")).toBeInTheDocument();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("passes size and aspectRatio to the shimmer", () => {
      render(<CountryFlag code="us" size={48} aspectRatio={1} loading />);

      const shimmer = screen.getByRole("status");
      expect(shimmer).toHaveStyle({ width: "48px", height: "48px" });
    });

    it("transitions from loading to loaded when prop changes", () => {
      const { rerender } = render(<CountryFlag code="us" loading />);

      expect(screen.getByRole("status")).toBeInTheDocument();

      rerender(<CountryFlag code="us" loading={false} />);

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.getByRole("img")).toBeInTheDocument();
    });
  });
});

describe("CountryFlagGroup", () => {
  describe("Rendering", () => {
    it("renders all children when no max is set", () => {
      render(
        <CountryFlagGroup>
          <CountryFlag code="us" />
          <CountryFlag code="gb" />
          <CountryFlag code="ca" />
        </CountryFlagGroup>,
      );

      const flags = screen.getAllByRole("img");
      expect(flags).toHaveLength(3);
    });

    it("limits visible flags and shows count badge when max is set", () => {
      render(
        <CountryFlagGroup maxVisible={2} size="lg">
          <CountryFlag code="us" />
          <CountryFlag code="gb" />
          <CountryFlag code="ca" />
          <CountryFlag code="de" />
        </CountryFlagGroup>,
      );

      // 2 visible flags + 1 count badge (role="img")
      const imgs = screen.getAllByRole("img");
      expect(imgs).toHaveLength(3);
      expect(screen.getByText("+2")).toBeInTheDocument();
    });

    it("shows all children when max is 0 (treated as no limit)", () => {
      render(
        <CountryFlagGroup maxVisible={0}>
          <CountryFlag code="us" />
          <CountryFlag code="gb" />
        </CountryFlagGroup>,
      );

      const flags = screen.getAllByRole("img");
      expect(flags).toHaveLength(2);
    });

    it("shows all children when max is negative (treated as no limit)", () => {
      render(
        <CountryFlagGroup maxVisible={-1}>
          <CountryFlag code="us" />
          <CountryFlag code="gb" />
        </CountryFlagGroup>,
      );

      const flags = screen.getAllByRole("img");
      expect(flags).toHaveLength(2);
    });

    it("floors non-integer max values", () => {
      render(
        <CountryFlagGroup maxVisible={2.9} size="md">
          <CountryFlag code="us" />
          <CountryFlag code="gb" />
          <CountryFlag code="ca" />
          <CountryFlag code="de" />
        </CountryFlagGroup>,
      );

      // max floors to 2 → 2 flags + 1 count badge
      expect(screen.getByText("+2")).toBeInTheDocument();
    });
  });

  describe("Context — classes.item", () => {
    it("passes classes.item to child CountryFlags via context", () => {
      render(
        <CountryFlagGroup classes={{ item: "rounded-full ring-2" }}>
          <CountryFlag code="us" />
        </CountryFlagGroup>,
      );

      const flag = screen.getByRole("img");
      expect(flag.className).toContain("rounded-full");
      expect(flag.className).toContain("ring-2");
    });

    it("draws a grouped flag's hairline over the image, so the flag beneath cannot show through", () => {
      render(
        <>
          <CountryFlag code="fr" data-testid="alone" />
          <CountryFlagGroup>
            <CountryFlag code="us" data-testid="grouped" />
          </CountryFlagGroup>
        </>,
      );
      const grouped = screen.getByTestId("grouped").className.split(/\s+/);
      // The translucent border strip is gone; the overlay carries the hairline
      // in the root's own border colour.
      expect(grouped).toContain("border-0");
      expect(grouped).not.toContain("border");
      expect(grouped).toContain("relative");
      expect(grouped).toContain("after:border");
      expect(grouped).toContain("after:[border-color:inherit]");
      // A standalone flag keeps its border: nothing overlaps it.
      const alone = screen.getByTestId("alone").className.split(/\s+/);
      expect(alone).toContain("border");
      expect(alone).not.toContain("after:border");
    });

    it("adds no hairline overlay to a grouped flag whose root draws no border", () => {
      render(
        <CountryFlagGroup>
          <CountryFlag code="us" classes={{ root: "border-0" }} data-testid="f" />
          <CountryFlag code="gb" unstyled data-testid="u" />
        </CountryFlagGroup>,
      );
      expect(screen.getByTestId("f").className).not.toContain("after:border");
      expect(screen.getByTestId("u").className).not.toContain("after:border");
    });
  });

  describe("Surplus rendering", () => {
    it("uses renderSurplus when provided instead of default count badge", () => {
      render(
        <CountryFlagGroup
          maxVisible={1}
          renderSurplus={(count) => (
            <span data-testid="custom-surplus">{count} more</span>
          )}
        >
          <CountryFlag code="us" />
          <CountryFlag code="gb" />
          <CountryFlag code="ca" />
        </CountryFlagGroup>,
      );

      expect(screen.getByTestId("custom-surplus")).toHaveTextContent("2 more");
      expect(screen.queryByText("+2")).not.toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("has role=group with a descriptive aria-label", () => {
      render(
        <CountryFlagGroup>
          <CountryFlag code="us" />
          <CountryFlag code="gb" />
        </CountryFlagGroup>,
      );

      const group = screen.getByRole("group");
      expect(group).toHaveAttribute(
        "aria-label",
        "Flag group with 2 flags",
      );
    });

    it("includes remaining count in aria-label when max is set", () => {
      render(
        <CountryFlagGroup maxVisible={1} size="md">
          <CountryFlag code="us" />
          <CountryFlag code="gb" />
          <CountryFlag code="ca" />
        </CountryFlagGroup>,
      );

      expect(screen.getByRole("group")).toHaveAttribute(
        "aria-label",
        "Flag group with 3 flags, 2 more not shown",
      );
    });

    it("uses singular 'flag' for a single child", () => {
      render(
        <CountryFlagGroup>
          <CountryFlag code="us" />
        </CountryFlagGroup>,
      );

      expect(screen.getByRole("group")).toHaveAttribute(
        "aria-label",
        "Flag group with 1 flag",
      );
    });
  });
});

describe("CountryFlagGroupCount", () => {
  it("renders the count with a plus prefix", () => {
    render(<CountryFlagGroupCount count={5} />);

    expect(screen.getByText("+5")).toBeInTheDocument();
  });

  it("sets role=img with an accessible label", () => {
    render(<CountryFlagGroupCount count={3} />);

    const el = screen.getByRole("img");
    expect(el).toHaveAttribute(
      "aria-label",
      "3 more flags not shown",
    );
  });

  it("uses singular when count is 1", () => {
    render(<CountryFlagGroupCount count={1} />);

    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      "1 more flag not shown",
    );
  });

  it("accepts size as a named preset, and occupies exactly one flag's tile", () => {
    render(<CountryFlagGroupCount count={2} size="xl" />);

    const el = screen.getByRole("img");
    // xl = 32px wide, 32 * 0.75 = 24px tall — the tile a flag occupies, fixed.
    // It used to be `minWidth: height` with padding, so the box was narrower
    // than a flag and grew with the count; `+2` and `+47` disagreed and the
    // row moved under them.
    expect(el).toHaveStyle({ width: "32px", minWidth: "32px", maxWidth: "32px", height: "24px" });
  });

  it("centres its count in the tile and paints above the positioned flags before it", () => {
    render(<CountryFlagGroupCount count={2} size={64} />);
    const el = screen.getByRole("img");
    // The tile is the last in the row and fully visible: a 6px start padding
    // for a "covered" edge put `+2` 3px right of centre.
    expect(parseFloat(el.style.paddingInlineStart)).toBe(0);
    // Grouped flags are `relative` for their hairline overlay; an unpositioned
    // tile would paint beneath them.
    expect(el.className.split(/\s+/)).toContain("relative");
  });

  it("renders the same box whatever the count, and stays in the stack", () => {
    const { rerender } = render(<CountryFlagGroupCount count={2} size="xl" />);
    const small = screen.getByRole("img").getAttribute("style");
    rerender(<CountryFlagGroupCount count={47} size="xl" />);
    const large = screen.getByRole("img").getAttribute("style");
    // Same geometry for both, and no margin cancelling the row's overlap —
    // AvatarGroup's surplus settled this and the flag one had not followed.
    expect(large).toBe(small);
    expect(small).not.toMatch(/margin-left/);
  });

  it("lays the count out left to right, so RTL does not paint it as \"2+\"", () => {
    render(
      <div dir="rtl">
        <CountryFlagGroupCount count={2} />
      </div>,
    );

    // `+` is bidi-neutral; without an LTR run it resolved to the RTL context.
    const text = screen.getByText("+2");
    expect(text.closest("[dir]")).toHaveAttribute("dir", "ltr");
    expect(screen.getByRole("img")).toHaveTextContent(/^\+2$/);
  });

  it("does not clip its tile inside a tooltip trigger, and focuses with the library ring", () => {
    render(<CountryFlagGroupCount count={2} tooltip="Japan, Germany" />);

    const trigger = screen.getByRole("img").parentElement!;
    expect(trigger).toHaveAttribute("tabindex", "0");
    // The trigger was once `truncate`, and its overflow cut off the group's
    // outline ring. It carries no overflow clip, in class or style.
    expect(trigger.className.split(/\s+/)).not.toEqual(expect.arrayContaining(["truncate"]));
    expect(trigger.className).not.toMatch(/(^|\s)overflow-(hidden|clip)(\s|$)/);
    expect(trigger.style.overflow).toBe("");
    expect(trigger.className).toContain("focus-visible:ring-cl-accent");
    // The tile's own 2px outline sits where an unoffset ring would, and
    // painted over it: the ring has to start outside that band.
    expect(trigger.className).toContain("focus-visible:ring-offset-2");
    expect(trigger.className).toContain("focus-visible:ring-offset-transparent");
    expect(trigger.className).toContain("focus-visible:rounded-[5px]");
  });

  it("caps the count it displays", () => {
    render(<CountryFlagGroupCount count={250} size="xl" />);
    // Three glyphs is what a flag-sized tile holds; the full number stays in
    // the accessible name.
    expect(screen.getByRole("img")).toHaveTextContent("+99");
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "250 more flags not shown");
  });

  it("forwards ref", () => {
    const ref = vi.fn();
    render(<CountryFlagGroupCount count={1} ref={ref} />);

    expect(ref).toHaveBeenCalledWith(expect.any(HTMLDivElement));
  });
});

describe("CountryFlagShimmer", () => {
  it("renders a loading placeholder with correct dimensions", () => {
    render(<CountryFlagShimmer size="lg" />);

    const el = screen.getByRole("status");
    // lg = 24px width, 18px height (24 * 0.75)
    expect(el).toHaveStyle({ width: "24px", height: "18px" });
  });

  it("announces loading state to screen readers", () => {
    render(<CountryFlagShimmer />);

    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-label",
      "Loading flag",
    );
  });

  it("supports custom aspect ratio", () => {
    render(<CountryFlagShimmer size={40} aspectRatio={1} />);

    expect(screen.getByRole("status")).toHaveStyle({
      width: "40px",
      height: "40px",
    });
  });

  it("can disable animation", () => {
    render(<CountryFlagShimmer animate={false} />);

    expect(screen.getByRole("status").className).not.toContain("animate-pulse");
  });
});

describe("CountryFlagGroupShimmer", () => {
  it("renders the specified number of shimmer items", () => {
    render(<CountryFlagGroupShimmer count={5} />);

    const el = screen.getByRole("status");
    // 5 placeholder tiles inside the wrapper (each holds its own fill)
    expect(el.querySelectorAll(":scope > span")).toHaveLength(5);
  });

  it("defaults to 3 shimmer items", () => {
    render(<CountryFlagGroupShimmer />);

    expect(screen.getByRole("status").querySelectorAll(":scope > span")).toHaveLength(3);
  });

  it("renders an extra placeholder when showCount is true", () => {
    render(<CountryFlagGroupShimmer count={2} showCount />);

    // 2 items + 1 count placeholder
    expect(screen.getByRole("status").querySelectorAll(":scope > span")).toHaveLength(3);
  });

  it("pulses only the fill, inside an opaque tile, so overlaps do not double the alpha", () => {
    render(<CountryFlagGroupShimmer count={2} size={48} />);

    const tiles = Array.from(screen.getByRole("status").querySelectorAll<HTMLElement>(":scope > span"));
    for (const tile of tiles) {
      // One translucent pulsing tile per flag painted a seam at every overlap.
      expect(tile.className).not.toContain("animate-pulse");
      expect(tile.style.backgroundColor).toBe("var(--cl-flag-group-ring, var(--cl-bg))");
      const fill = tile.querySelector<HTMLElement>(":scope > span");
      expect(fill).not.toBeNull();
      expect(fill!.className).toContain("bg-cl-bg-skeleton");
      expect(fill!.className).toContain("animate-pulse");
    }
  });

  it("cuts its ring from --cl-flag-group-ring, so a consumer can match it to their surface", () => {
    render(<CountryFlagGroupShimmer count={2} showCount />);

    const tiles = Array.from(screen.getByRole("status").querySelectorAll<HTMLElement>(":scope > span"));
    // Hard-coded to the page colour, the ring showed as a halo on any other
    // surface, with no way to change it.
    for (const tile of tiles) {
      expect(tile.style.boxShadow).toBe("0 0 0 2px var(--cl-flag-group-ring, var(--cl-bg))");
    }
  });

  it("rounds its tiles with the radius given to the row", () => {
    render(<CountryFlagGroupShimmer count={2} className="rounded-[3px]" />);

    const tiles = Array.from(screen.getByRole("status").querySelectorAll<HTMLElement>(":scope > span"));
    // The class used to round only the row; every tile stayed square.
    for (const tile of tiles) expect(tile.style.borderRadius).toBe("inherit");
  });

  it("draws the count placeholder at the surplus tile's 4:3, whatever the flags' ratio", () => {
    render(<CountryFlagGroupShimmer count={1} size={48} aspectRatio={1} showCount />);

    const [flag, countTile] = Array.from(
      screen.getByRole("status").querySelectorAll<HTMLElement>(":scope > span"),
    );
    expect(flag).toHaveStyle({ width: "48px", height: "48px" });
    expect(countTile).toHaveStyle({ width: "48px", height: "36px" });
  });

  it("announces loading to screen readers", () => {
    render(<CountryFlagGroupShimmer />);

    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-label",
      "Loading flag group",
    );
  });
});

describe("CountryFlagGroup unstyled", () => {
  const pulsing = (root: HTMLElement) => root.querySelectorAll(".animate-pulse").length;

  it("passes unstyled to every flag it renders, so a loading flag or shimmer stops pulsing", () => {
    const styled = render(
      <CountryFlagGroup>
        <CountryFlag code="us" loading />
        <CountryFlag code="gb" loading />
        <CountryFlagShimmer />
      </CountryFlagGroup>,
    );
    expect(pulsing(styled.container)).toBe(3);
    styled.unmount();

    const { container } = render(
      <CountryFlagGroup unstyled>
        <CountryFlag code="us" loading />
        <CountryFlag code="gb" loading />
        <CountryFlagShimmer />
      </CountryFlagGroup>,
    );
    expect(pulsing(container)).toBe(0);
    expect(container.firstElementChild).not.toHaveAttribute("unstyled");
  });

  it("keeps a flag's own unstyled inside a styled group", () => {
    const { container } = render(
      <CountryFlagGroup>
        <CountryFlag code="us" loading unstyled />
        <CountryFlag code="gb" loading />
      </CountryFlagGroup>,
    );
    expect(pulsing(container)).toBe(1);
  });
});
