"use client";

import { useState } from "react";
import { Breadcrumb, type BreadcrumbItem } from "@chumlab/ui/breadcrumb";

const basicItems: BreadcrumbItem[] = [
  { id: "home", label: "Home" },
  { id: "products", label: "Products" },
  { id: "electronics", label: "Electronics" },
  { id: "phones", label: "Phones" },
];

export default function BreadcrumbExample() {
  const [coloredClicked, setColoredClicked] = useState("nothing yet");
  return (
    <>
      <Breadcrumb
        items={basicItems}
        classes={{
          root: "p-4 rounded-cl-md bg-cl-accent-surface",
          list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-3 py-1.5 text-sm rounded-full transition-colors cursor-pointer bg-transparent border border-none text-cl-accent-hover hover:text-cl-accent-hover hover:bg-cl-accent-surface focus-visible:ring-offset-0 data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:text-cl-text data-[state=active]:hover:bg-transparent",
          separator: "text-cl-accent-hover",
        }}
        onItemClick={(item) => setColoredClicked(item.label)}
      />
      <p className="mt-3 text-xs text-cl-text-secondary">Clicked: {coloredClicked}</p>
    </>
  );
}
