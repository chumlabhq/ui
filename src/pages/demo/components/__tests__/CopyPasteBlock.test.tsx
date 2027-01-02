import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CopyPasteBlock } from "../ComponentDocs.js";

/**
 * The React / Next.js tabs and the Copy button were 29px tall on a phone with
 * nothing extending them. On a coarse pointer each gets an ::after that
 * reaches 44px vertically — the Button recipe — and stays inside its own width.
 */
describe("the copy-paste block's controls on a coarse pointer", () => {
  it("each reach a 44px touch target", () => {
    render(
      <MemoryRouter>
        <CopyPasteBlock name="Button" />
      </MemoryRouter>,
    );
    const controls = [
      screen.getByRole("button", { name: /React/ }),
      screen.getByRole("button", { name: /Next\.js/ }),
      screen.getByRole("button", { name: "Copy" }),
    ];
    for (const el of controls) {
      const classes = el.className.split(/\s+/);
      expect(classes).toEqual(
        expect.arrayContaining([
          "relative",
          "pointer-coarse:after:absolute",
          "pointer-coarse:after:inset-x-0",
          "pointer-coarse:after:inset-y-[min(0px,calc(50%-1.375rem))]",
        ]),
      );
    }
  });
});
