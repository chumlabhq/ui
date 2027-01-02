import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ReactElement } from "react";
import CircularLoader from "../CircularLoader.js";
import LinearLoader from "../LinearLoader.js";
import DotLoader from "../DotLoader.js";
import PulseLoader from "../PulseLoader.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

describe("CircularLoader", () => {
  it("renders with role='status' and aria-label", () => {
    render(<CircularLoader />);
    const loader = screen.getByRole("status");
    expect(loader).toBeInTheDocument();
    expect(loader).toHaveAttribute("aria-label", "Loading");
  });

  it("renders an SVG element", () => {
    render(<CircularLoader />);
    const loader = screen.getByRole("status");
    expect(loader.querySelector("svg")).toBeInTheDocument();
  });

  it("applies default size via CSS variable", () => {
    render(<CircularLoader />);
    const loader = screen.getByRole("status");
    expect(loader.style.getPropertyValue("--loader-size")).toBe("20px");
  });

  it("applies custom size via CSS variable", () => {
    render(<CircularLoader size={48} />);
    const loader = screen.getByRole("status");
    expect(loader.style.getPropertyValue("--loader-size")).toBe("48px");
  });

  it("applies a custom animationDuration via CSS variable", () => {
    render(<CircularLoader animationDuration={2000} />);
    const loader = screen.getByRole("status");
    expect(loader.style.getPropertyValue("--loader-duration")).toBe("2000ms");
  });

  it("applies custom trackColor via CSS variable", () => {
    render(<CircularLoader trackColor="red" />);
    const loader = screen.getByRole("status");
    expect(loader.style.getPropertyValue("--loader-track")).toBe("red");
  });

  it("applies custom className", () => {
    render(<CircularLoader className="my-custom-class" />);
    const loader = screen.getByRole("status");
    expect(loader).toHaveClass("my-custom-class");
  });

  it("sets data-reduce-motion when reduceMotion is true", () => {
    render(<CircularLoader reduceMotion={true} />);
    const loader = screen.getByRole("status");
    expect(loader).toHaveAttribute("data-reduce-motion", "true");
  });

  it("forwards additional HTML attributes", () => {
    render(<CircularLoader data-testid="circular" />);
    expect(screen.getByTestId("circular")).toBeInTheDocument();
  });

  it("fades only the default track, not a trackColor", () => {
    const { container, rerender } = render(<CircularLoader />);
    const track = () => container.querySelectorAll("circle")[0];
    expect(track()).toHaveAttribute("data-default-track", "true");
    expect(track().getAttribute("class")).toContain("data-[default-track]:opacity-20");
    rerender(<CircularLoader trackColor="var(--cl-error-bg)" />);
    expect(track()).not.toHaveAttribute("data-default-track");
    expect(track().getAttribute("class") ?? "").not.toMatch(/(^|\s)opacity-20(\s|$)/);
  });

  it("uses custom thickness for circles", () => {
    render(<CircularLoader thickness={4} />);
    const loader = screen.getByRole("status");
    const circles = loader.querySelectorAll("circle");
    expect(circles.length).toBe(2);
    circles.forEach((circle) => {
      expect(circle.getAttribute("stroke-width")).toBe("4");
    });
  });
});

describe("LinearLoader", () => {
  it("renders with role='status' and aria-label", () => {
    render(<LinearLoader />);
    const loader = screen.getByRole("status");
    expect(loader).toBeInTheDocument();
    expect(loader).toHaveAttribute("aria-label", "Loading");
  });

  it("applies default height", () => {
    render(<LinearLoader />);
    const loader = screen.getByRole("status");
    expect(loader.style.height).toBe("4px");
  });

  it("applies custom height", () => {
    render(<LinearLoader height={8} />);
    const loader = screen.getByRole("status");
    expect(loader.style.height).toBe("8px");
  });

  it("applies default width of 100%", () => {
    render(<LinearLoader />);
    const loader = screen.getByRole("status");
    expect(loader.style.width).toBe("100%");
  });

  it("applies numeric width in px", () => {
    render(<LinearLoader width={200} />);
    const loader = screen.getByRole("status");
    expect(loader.style.width).toBe("200px");
  });

  it("applies string width directly", () => {
    render(<LinearLoader width="50%" />);
    const loader = screen.getByRole("status");
    expect(loader.style.width).toBe("50%");
  });

  it("applies custom borderRadius", () => {
    render(<LinearLoader borderRadius={4} />);
    const loader = screen.getByRole("status");
    expect(loader.style.borderRadius).toBe("4px");
  });

  it("applies custom className", () => {
    render(<LinearLoader className="my-linear" />);
    const loader = screen.getByRole("status");
    expect(loader).toHaveClass("my-linear");
  });

  it("sets data-reduce-motion when reduceMotion is true", () => {
    render(<LinearLoader reduceMotion={true} />);
    const loader = screen.getByRole("status");
    expect(loader).toHaveAttribute("data-reduce-motion", "true");
  });

  it("applies custom trackColor as background", () => {
    render(<LinearLoader trackColor="blue" />);
    const loader = screen.getByRole("status");
    expect(loader.style.backgroundColor).toBe("blue");
  });

  it("animates a partial segment, not a full-width bar", () => {
    render(<LinearLoader />);
    const bar = screen.getByRole("status").firstElementChild as HTMLElement;
    expect(bar.style.width).toBe("40%");
    expect(bar.style.inset).toBe("");
  });

  // LDR-1: anchored by insetInlineStart, an RTL segment sat at the right edge
  // even when the direction variable was missing (no `:dir()` support, or the
  // class that sets it replaced), so it swept left-to-right off the right edge
  // and never covered the inline-end fifth. The anchor must read the same
  // variable as the keyframes, and fall back to the left edge without it.
  it("anchors the segment from the direction variable, not the inline-start edge", () => {
    render(<LinearLoader />);
    const bar = screen.getByRole("status").firstElementChild as HTMLElement;
    expect(bar.style.insetInlineStart).toBe("");
    expect(bar.style.left).toBe("calc((1 - var(--cl-linear-loader-dir, 1)) * 30%)");
  });

  it("parks the segment mid-track under reduced motion, so it never reads as complete", () => {
    render(<LinearLoader reduceMotion />);
    const bar = screen.getByRole("status").firstElementChild as HTMLElement;
    expect(bar.getAttribute("style")).toMatch(/animation:\s*none/);
    expect(bar.style.width).toBe("40%");
    expect(bar.style.left).toBe("30%");
  });

  it("mirrors the sweep in RTL through the direction variable", () => {
    render(<LinearLoader />);
    const cls = screen.getByRole("status").className.split(/\s+/);
    // Keyed on the element's own computed direction: the `rtl:` variant also
    // matches inside [dir="rtl"] *, so an LTR island in an RTL page reversed.
    expect(cls).toContain("[&:dir(rtl)]:[--cl-linear-loader-dir:-1]");
    expect(cls).not.toContain("rtl:[--cl-linear-loader-dir:-1]");
    // The keyframes that read it ship in the library stylesheet.
    expect(KEYFRAMES_CSS).toMatch(/@keyframes linear-loader-slide\s*\{[^}]*var\(--cl-linear-loader-dir, 1\)/);
  });
});

/** The stylesheet scripts/build-styles.mjs appends to dist/styles.css. */
const KEYFRAMES_CSS = readFileSync(resolve(process.cwd(), "src/styles/keyframes.css"), "utf8");

// LDR-13: the keyframes ship once, in dist/styles.css (src/styles/keyframes.css).
// Each loader also rendered its own copy in a <style> element inside its
// role="status" node: one stylesheet per instance, in the accessibility tree's
// status subtree.
describe("the animated loaders carry no stylesheet of their own", () => {
  const cases: [string, () => ReactElement, string[]][] = [
    ["LinearLoader", () => <LinearLoader />, ["linear-loader-slide"]],
    ["DotLoader", () => <DotLoader />, ["dot-loader-bounce"]],
    ["PulseLoader", () => <PulseLoader />, ["pulse-loader-core", "pulse-loader-ring"]],
  ];
  for (const [name, renderLoader, keyframes] of cases) {
    it(`${name} renders no <style>, and its keyframes are in the shipped sheet`, () => {
      const { container } = render(renderLoader());
      expect(container.querySelector("style")).toBeNull();
      for (const k of keyframes) expect(KEYFRAMES_CSS).toContain(`@keyframes ${k} {`);
      // And it still names them.
      const named = [screen.getByRole("status"), ...screen.getByRole("status").querySelectorAll("*")]
        .map((el) => (el as HTMLElement).style.animation ?? "")
        .join(" ");
      for (const k of keyframes) expect(named).toContain(k);
    });
  }
});

describe("DotLoader", () => {
  it("renders with role='status' and aria-label", () => {
    render(<DotLoader />);
    const loader = screen.getByRole("status");
    expect(loader).toBeInTheDocument();
    expect(loader).toHaveAttribute("aria-label", "Loading");
  });

  it("renders 3 dots by default", () => {
    render(<DotLoader />);
    const loader = screen.getByRole("status");
    const dotElements = Array.from(loader.children).filter(
      (el) => el.tagName !== "STYLE"
    );
    expect(dotElements).toHaveLength(3);
  });

  it("renders custom number of dots", () => {
    render(<DotLoader count={5} />);
    const loader = screen.getByRole("status");
    const dotElements = Array.from(loader.children).filter(
      (el) => el.tagName !== "STYLE"
    );
    expect(dotElements).toHaveLength(5);
  });

  it("applies custom size", () => {
    render(<DotLoader size={12} />);
    const loader = screen.getByRole("status");
    const firstDot = Array.from(loader.children).find(
      (el) => el.tagName !== "STYLE"
    ) as HTMLElement;
    expect(firstDot.style.width).toBe("12px");
    expect(firstDot.style.height).toBe("12px");
  });

  it("applies custom gap", () => {
    render(<DotLoader gap={8} />);
    const loader = screen.getByRole("status");
    expect(loader.style.gap).toBe("8px");
  });

  it("applies custom className", () => {
    render(<DotLoader className="my-dots" />);
    const loader = screen.getByRole("status");
    expect(loader).toHaveClass("my-dots");
  });

  it("sets data-reduce-motion when reduceMotion is true", () => {
    render(<DotLoader reduceMotion={true} />);
    const loader = screen.getByRole("status");
    expect(loader).toHaveAttribute("data-reduce-motion", "true");
  });
});

describe("PulseLoader", () => {
  it("renders with role='status' and aria-label", () => {
    render(<PulseLoader />);
    const loader = screen.getByRole("status");
    expect(loader).toBeInTheDocument();
    expect(loader).toHaveAttribute("aria-label", "Loading");
  });

  it("applies default size of 40px", () => {
    render(<PulseLoader />);
    const loader = screen.getByRole("status");
    expect(loader.style.width).toBe("40px");
    expect(loader.style.height).toBe("40px");
  });

  it("applies custom size", () => {
    render(<PulseLoader size={60} />);
    const loader = screen.getByRole("status");
    expect(loader.style.width).toBe("60px");
    expect(loader.style.height).toBe("60px");
  });

  it("renders core dot and default 2 rings", () => {
    render(<PulseLoader />);
    const loader = screen.getByRole("status");
    const spanElements = Array.from(loader.children).filter(
      (el) => el.tagName === "SPAN"
    );
    // 1 core dot + 2 rings
    expect(spanElements).toHaveLength(3);
  });

  it("renders custom number of rings", () => {
    render(<PulseLoader rings={4} />);
    const loader = screen.getByRole("status");
    const spanElements = Array.from(loader.children).filter(
      (el) => el.tagName === "SPAN"
    );
    // 1 core dot + 4 rings
    expect(spanElements).toHaveLength(5);
  });

  it("applies custom className", () => {
    render(<PulseLoader className="my-pulse" />);
    const loader = screen.getByRole("status");
    expect(loader).toHaveClass("my-pulse");
  });

  it("sets data-reduce-motion when reduceMotion is true", () => {
    render(<PulseLoader reduceMotion={true} />);
    const loader = screen.getByRole("status");
    expect(loader).toHaveAttribute("data-reduce-motion", "true");
  });

  it("spreads the rings under reduced motion instead of stacking them", () => {
    render(<PulseLoader rings={3} reduceMotion />);
    const rings = Array.from(screen.getByRole("status").querySelectorAll("span")).slice(1);
    const scales = rings.map((r) => r.style.transform);
    expect(scales[0]).toBe("scale(1)");
    expect(new Set(scales).size).toBe(3);
  });

  it("leaves ring transforms to the animation when motion is allowed", () => {
    render(<PulseLoader rings={3} />);
    const rings = Array.from(screen.getByRole("status").querySelectorAll("span")).slice(1);
    for (const r of rings) expect(r.style.transform).toBe("");
  });

  it("forwards additional HTML attributes", () => {
    render(<PulseLoader data-testid="pulse" />);
    expect(screen.getByTestId("pulse")).toBeInTheDocument();
  });
});
