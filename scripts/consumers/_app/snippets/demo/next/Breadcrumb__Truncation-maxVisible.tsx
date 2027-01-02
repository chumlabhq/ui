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
  const [truncClicked, setTruncClicked] = useState<{ example: string; label: string } | null>(null);
  return (
    <>
      <Breadcrumb
        items={longItems}
        maxVisible={3}
        classes={{
          list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border border-none rounded text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary",
          separator: "text-cl-text-tertiary",
          link: "flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline",
          ellipsisTrigger: "flex items-center justify-center w-8 h-8 rounded-cl-md pointer-coarse:after:-inset-1.5 transition-colors cursor-pointer bg-cl-bg-hover hover:bg-cl-text/[0.14] text-cl-text-secondary",
          content: "flex flex-col min-w-40 rounded-cl-md shadow-lg py-1 bg-cl-bg-elevated border border-cl-border",
          collapsedItem: "flex items-center gap-2 px-3 py-2 text-sm cursor-pointer w-full text-start bg-transparent border border-none text-cl-text-secondary hover:bg-cl-text/[0.08] hover:text-cl-text data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-secondary",
        }}
        onItemClick={(item) => setTruncClicked({ example: "trunc-3", label: item.label })}
      />
      <p className="mt-3 text-xs text-cl-text-secondary">
        Clicked: {truncClicked?.example === "trunc-3" ? truncClicked.label : "nothing yet"}
      </p>
      <Breadcrumb
        items={longItems}
        maxVisible={4}
        classes={{
          list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border border-none rounded text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary",
          separator: "text-cl-text-tertiary",
          link: "flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline",
          ellipsisTrigger: "flex items-center justify-center w-8 h-8 rounded-cl-md pointer-coarse:after:-inset-1.5 transition-colors cursor-pointer bg-cl-bg-hover hover:bg-cl-text/[0.14] text-cl-text-secondary",
          content: "flex flex-col min-w-40 rounded-cl-md shadow-lg py-1 bg-cl-bg-elevated border border-cl-border",
          collapsedItem: "flex items-center gap-2 px-3 py-2 text-sm cursor-pointer w-full text-start bg-transparent border border-none text-cl-text-secondary hover:bg-cl-text/[0.08] hover:text-cl-text data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-secondary",
        }}
        onItemClick={(item) => setTruncClicked({ example: "trunc-4", label: item.label })}
      />
      <p className="mt-3 text-xs text-cl-text-secondary">
        Clicked: {truncClicked?.example === "trunc-4" ? truncClicked.label : "nothing yet"}
      </p>
    </>
  );
}
