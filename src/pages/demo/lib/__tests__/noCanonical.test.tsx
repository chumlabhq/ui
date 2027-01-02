import { afterEach, describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PreviewRoute from "../../previews/PreviewRoute.js";

afterEach(() => {
  document.head.querySelectorAll('link[rel="canonical"]').forEach((l) => l.remove());
});

describe("preview routes and the homepage canonical", () => {
  it("takes index.html's canonical out while a noindex preview is shown, and puts it back after", () => {
    const link = document.createElement("link");
    link.rel = "canonical";
    link.href = "https://chumlab.com/";
    document.head.appendChild(link);

    const { unmount } = render(
      <MemoryRouter initialEntries={["/preview/DatePicker/phone"]}>
        <Routes>
          <Route path="/preview/:component/:example" element={<PreviewRoute />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();

    unmount();
    expect(document.head.querySelector('link[rel="canonical"]')).toBe(link);
  });
});
