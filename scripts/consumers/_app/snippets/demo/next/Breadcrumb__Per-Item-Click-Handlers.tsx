"use client";

import { useState } from "react";
import { Breadcrumb } from "@chumlab/ui/breadcrumb";

export default function BreadcrumbExample() {
  const [perItemClick, setPerItemClick] = useState("nothing yet");
  const [perItemGlobal, setPerItemGlobal] = useState("nothing yet");
  return (
    <>
      <Breadcrumb
        items={
          [
            {
              id: "home",
              label: "Home",
              onClick: () => setPerItemClick("Home")
            },
            {
              id: "products",
              label: "Products",
              onClick: () => setPerItemClick("Products")
            },
            { id: "electronics", label: "Electronics" },
            { id: "phones", label: "Phones" }
          ]
        }
        classes={{
          list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border border-none rounded text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary",
          separator: "text-cl-text-tertiary",
          link: "flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline",
        }}
        onItemClick={
          (item) => {
            setPerItemGlobal(item.label);
            // An item with no onClick clears the line, so it never shows the
            // previous item's handler as if this click had run it.
            if (!item.onClick) setPerItemClick("none (this item has no onClick)");
          }
        }
      />
      <p className="mt-3 text-xs text-cl-text-secondary">item.onClick: {perItemClick}</p>
      <p className="text-xs text-cl-text-secondary">onItemClick: {perItemGlobal}</p>
    </>
  );
}
