import { describe, it, expect } from "vitest";
import { getVisiblePages, listEdgeMask, revealInList, settleListScroll } from "../utils/helpers.js";

describe("getVisiblePages", () => {
  describe("edge cases", () => {
    it("returns [] when totalPages is 0", () => {
      expect(getVisiblePages(0, 1)).toEqual([]);
    });

    it("returns [] when totalPages is negative", () => {
      expect(getVisiblePages(-1, 1)).toEqual([]);
    });

    it("returns [1] when totalPages is 1", () => {
      expect(getVisiblePages(1, 1)).toEqual([1]);
    });
  });

  describe("no ellipsis (totalPages fits in totalSlots)", () => {
    it("returns all pages when totalPages <= totalSlots", () => {
      // siblingCount=1 → totalSlots = 1*2+5 = 7
      expect(getVisiblePages(7, 4)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it("returns all pages when totalPages is exactly 1 fewer than totalSlots", () => {
      expect(getVisiblePages(6, 3)).toEqual([1, 2, 3, 4, 5, 6]);
    });
  });

  describe("left ellipsis only (showLeftEllipsis && !showRightEllipsis) — lines 28-34", () => {
    it("returns [1, ellipsis, ...rightRange] when near the end", () => {
      // totalPages=20, currentPage=18, siblingCount=1
      // leftSiblingIndex = max(18-1,1)=17, rightSiblingIndex = min(18+1,20)=19
      // showLeftEllipsis = 17>2 = true
      // showRightEllipsis = 19 < 20-1=19 → false
      const result = getVisiblePages(20, 18, 1);
      expect(result[0]).toBe(1);
      expect(result[1]).toBe("ellipsis");
      expect(result[result.length - 1]).toBe(20);
      expect(result.filter((x) => x === "ellipsis")).toHaveLength(1);
    });

    it("returns correct right range values when near last page", () => {
      // totalPages=15, currentPage=14, siblingCount=1
      // leftSiblingIndex=13, rightSiblingIndex=15
      // showLeftEllipsis=13>2=true, showRightEllipsis=15<14=false
      const result = getVisiblePages(15, 14, 1);
      expect(result[0]).toBe(1);
      expect(result[1]).toBe("ellipsis");
      // rightCount = 3 + 2*1 = 5 → pages 11..15
      const numericPages = result.filter((x): x is number => x !== "ellipsis");
      expect(numericPages).toContain(15);
      expect(numericPages).toContain(11);
    });

    it("works with larger siblingCount near the end", () => {
      // totalPages=30, currentPage=28, siblingCount=2
      // totalSlots = 2*2+5 = 9, 30>9
      // leftSiblingIndex=max(28-2,1)=26, rightSiblingIndex=min(28+2,30)=30
      // showLeftEllipsis=26>2=true, showRightEllipsis=30<29=false
      const result = getVisiblePages(30, 28, 2);
      expect(result[0]).toBe(1);
      expect(result[1]).toBe("ellipsis");
      expect(result[result.length - 1]).toBe(30);
      expect(result.filter((x) => x === "ellipsis")).toHaveLength(1);
    });
  });

  describe("right ellipsis only (!showLeftEllipsis && showRightEllipsis)", () => {
    it("returns [...leftRange, ellipsis, totalPages] when near the beginning", () => {
      // totalPages=20, currentPage=3, siblingCount=1
      // leftSiblingIndex=max(3-1,1)=2, rightSiblingIndex=min(3+1,20)=4
      // showLeftEllipsis=2>2=false, showRightEllipsis=4<19=true
      const result = getVisiblePages(20, 3, 1);
      expect(result[0]).toBe(1);
      expect(result[result.length - 2]).toBe("ellipsis");
      expect(result[result.length - 1]).toBe(20);
      expect(result.filter((x) => x === "ellipsis")).toHaveLength(1);
    });
  });

  describe("both ellipses (showLeftEllipsis && showRightEllipsis)", () => {
    it("returns [1, ellipsis, ...middle, ellipsis, totalPages]", () => {
      // totalPages=20, currentPage=10, siblingCount=1
      // leftSiblingIndex=9, rightSiblingIndex=11
      // showLeftEllipsis=9>2=true, showRightEllipsis=11<19=true
      const result = getVisiblePages(20, 10, 1);
      expect(result[0]).toBe(1);
      expect(result[1]).toBe("ellipsis");
      expect(result[result.length - 2]).toBe("ellipsis");
      expect(result[result.length - 1]).toBe(20);
    });
  });

  describe("currentPage clamping", () => {
    it("clamps currentPage below 1 to 1", () => {
      const resultNeg = getVisiblePages(20, -5, 1);
      const resultNorm = getVisiblePages(20, 1, 1);
      expect(resultNeg).toEqual(resultNorm);
    });

    it("clamps currentPage above totalPages to totalPages", () => {
      const resultOver = getVisiblePages(20, 100, 1);
      const resultNorm = getVisiblePages(20, 20, 1);
      expect(resultOver).toEqual(resultNorm);
    });
  });
});

describe("getVisiblePages never spends an ellipsis on a single page", () => {
  it("shows page 2 rather than an ellipsis that would hide only page 2", () => {
    // siblingCount=2 on page 5: the left gap is page 2 alone.
    expect(getVisiblePages(30, 5, 2)).toEqual([1, 2, 3, 4, 5, 6, 7, "ellipsis", 30]);
    // siblingCount=0 on page 3, the fit's narrowest step.
    expect(getVisiblePages(10, 3, 0)).toEqual([1, 2, 3, "ellipsis", 10]);
  });

  it("shows the second-to-last page rather than an ellipsis that would hide only it", () => {
    expect(getVisiblePages(30, 26, 2)).toEqual([1, "ellipsis", 24, 25, 26, 27, 28, 29, 30]);
    expect(getVisiblePages(10, 8, 0)).toEqual([1, "ellipsis", 8, 9, 10]);
  });

  it("keeps the ellipsis once it hides two pages or more, at the same item count", () => {
    expect(getVisiblePages(30, 6, 2)).toEqual([1, "ellipsis", 4, 5, 6, 7, 8, "ellipsis", 30]);
    expect(getVisiblePages(10, 4, 0)).toEqual([1, "ellipsis", 4, "ellipsis", 10]);
  });

  it("never renders the same page twice or out of order", () => {
    for (let total = 1; total <= 40; total += 1) {
      for (let s = 0; s <= 3; s += 1) {
        for (let page = 1; page <= total; page += 1) {
          const nums = getVisiblePages(total, page, s).filter((x): x is number => x !== "ellipsis");
          expect(nums).toEqual([...nums].sort((a, b) => a - b));
          expect(new Set(nums).size).toBe(nums.length);
          expect(nums).toContain(page);
        }
      }
    }
  });
});

describe("listEdgeMask", () => {
  it("dims a faded edge to 30% rather than to nothing, so a cut page still shows", () => {
    expect(listEdgeMask({ start: false, end: true }, false)).toBe(
      "linear-gradient(to right, #000, #000 0px, #000 calc(100% - 24px), rgb(0 0 0 / 0.3))",
    );
    // RTL: the end is on the left.
    expect(listEdgeMask({ start: false, end: true }, true)).toBe(
      "linear-gradient(to right, rgb(0 0 0 / 0.3), #000 24px, #000 calc(100% - 0px), #000)",
    );
  });
});

describe("settleListScroll", () => {
  // A 130 px list, 22 px of range (five 28 px pages with 4 px gaps).
  const five = { max: 22, width: 130 };

  it("settles on the start when the centred offset is within the fade and the page shows there", () => {
    expect(settleListScroll({ ...five, itemStart: 32, itemEnd: 60, at: -19 })).toBe(0);
  });

  it("settles on the far end for a last page when the whole range is narrower than the fade", () => {
    expect(settleListScroll({ ...five, itemStart: 128, itemEnd: 156, at: 22 })).toBe(22);
  });

  it("keeps the centred offset when the page is clear of both fades there", () => {
    expect(settleListScroll({ max: 200, width: 130, itemStart: 136, itemEnd: 164, at: 85 })).toBe(85);
  });
});

describe("revealInList", () => {
  it("leaves the scroll alone when the item is already clear of the fades", () => {
    expect(revealInList({ max: 50, width: 100, itemStart: 32, itemEnd: 60, at: 0 })).toBe(0);
  });

  it("scrolls the least distance that clears the trailing fade", () => {
    expect(revealInList({ max: 50, width: 100, itemStart: 64, itemEnd: 92, at: 0 })).toBe(16);
  });

  it("goes to the end when clearing the fade lands within the fade width of it", () => {
    expect(revealInList({ max: 50, width: 100, itemStart: 122, itemEnd: 150, at: 0 })).toBe(50);
  });

  it("clears the leading fade", () => {
    expect(revealInList({ max: 100, width: 100, itemStart: 64, itemEnd: 92, at: 60 })).toBe(40);
  });
});
