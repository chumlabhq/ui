import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Inline } from "../inlineMarkdown.js";

describe("Inline markdown", () => {
  it("renders a code span inside strong as code, without its backticks", () => {
    const { container } = render(<Inline text={'Sets **`role="img"`** on the root.'} />);
    const code = container.querySelector("strong code");
    expect(code?.textContent).toBe('role="img"');
    expect(container.textContent).toBe('Sets role="img" on the root.');
  });

  it("isolates the sentence in a <bdi>, so an RTL page keeps its full stop at the end", () => {
    const { container } = render(<Inline text="Root container wrapping `items`." />);
    const root = container.firstElementChild;
    expect(root?.tagName).toBe("BDI");
    expect(root?.textContent).toBe("Root container wrapping items.");
  });
});
