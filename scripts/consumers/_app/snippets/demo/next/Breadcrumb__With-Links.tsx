"use client";

import { useState } from "react";
import { Breadcrumb, type BreadcrumbItem } from "@chumlab/ui/breadcrumb";

const itemsWithLinks: BreadcrumbItem[] = [
  { id: "home", label: "Home", href: "/" },
  { id: "blog", label: "Blog", href: "/blog" },
  { id: "category", label: "Technology", href: "/blog/technology" },
  { id: "post", label: "Building Breadcrumb Components" },
];

export default function BreadcrumbExample() {
  const [linkItemClicked, setLinkItemClicked] = useState("not fired yet");
  return (
    <>
      <Breadcrumb
        items={itemsWithLinks}
        classes={{
          list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border border-none rounded text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary",
          separator: "text-cl-text-tertiary",
          link: "flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline",
        }}
        onItemClick={(item) => setLinkItemClicked(JSON.stringify(item))}
      />
      <p className="mt-3 text-xs text-cl-text-secondary break-all">
        onItemClick: {linkItemClicked}
      </p>
    </>
  );
}
