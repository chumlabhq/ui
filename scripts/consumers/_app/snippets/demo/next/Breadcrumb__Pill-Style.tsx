"use client";

import { useState } from "react";
import { Breadcrumb, type BreadcrumbItem } from "@chumlab/ui/breadcrumb";

const longItems: BreadcrumbItem[] = [
  { id: "home", label: "Home" },
  { id: "documentation", label: "Documentation" },
  { id: "themes", label: "Themes" },
  { id: "github", label: "GitHub" },
  { id: "components", label: "Components" },
  { id: "breadcrumb", label: "Breadcrumb" },
];

export default function BreadcrumbExample() {
  const [pillClicked, setPillClicked] = useState("nothing yet");
  return (
    <>
      <Breadcrumb
        items={longItems}
        maxVisible={4}
        classes={{
          list: "flex flex-wrap items-center gap-2 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-4 py-2 text-sm rounded-full transition-all cursor-pointer text-cl-text hover:text-cl-text bg-cl-bg-panel hover:bg-cl-bg-hover border border-cl-border-input hover:shadow-sm data-[state=active]:font-medium data-[state=active]:cursor-default data-[state=active]:hover:bg-cl-bg-panel data-[state=active]:hover:shadow-none",
          separator: "text-cl-text-secondary",
          ellipsisTrigger: "flex items-center justify-center w-10 h-10 rounded-full transition-all cursor-pointer bg-cl-bg-panel hover:bg-cl-bg-hover text-cl-text-secondary border border-cl-border-input hover:shadow-sm",
          content: "flex flex-col min-w-40 rounded-cl-lg shadow-lg py-2 bg-cl-bg-elevated border border-cl-border",
          collapsedItem: "flex items-center gap-2 px-4 py-2 text-sm cursor-pointer w-full text-start bg-transparent text-cl-text-secondary hover:bg-cl-text/[0.08] hover:text-cl-text",
          itemIcon: "shrink-0",
        }}
        onItemClick={(item) => setPillClicked(item.label)}
      />
      <p className="mt-3 text-xs text-cl-text-secondary">Clicked: {pillClicked}</p>
    </>
  );
}
