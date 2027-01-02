"use client";

import { useState } from "react";
import { Breadcrumb, type BreadcrumbItem } from "@chumlab/ui/breadcrumb";

const ArrowIcon = ({
  className = "",
  style = {},
}: {
  className?: string;
  style?: React.CSSProperties;
}) => (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    // A separator you pass is drawn as given, so it is yours to mirror: the
    // trail reverses in a right-to-left page and a fixed → would point back
    // at Home.
    className={`rtl:-scale-x-100 ${className}`}
    style={style}
  >
    <path
      fillRule="evenodd"
      d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
      clipRule="evenodd"
    />
  </svg>
);

const basicItems: BreadcrumbItem[] = [
  { id: "home", label: "Home" },
  { id: "products", label: "Products" },
  { id: "electronics", label: "Electronics" },
  { id: "phones", label: "Phones" },
];

export default function BreadcrumbExample() {
  const [separatorClicked, setSeparatorClicked] = useState<{ example: string; label: string } | null>(null);
  return (
    <>
      <Breadcrumb
        items={basicItems}
        separator="/"
        classes={{
          list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border border-none rounded text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary",
          separator: "text-cl-text-tertiary",
          link: "flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline",
        }}
        onItemClick={(item) => setSeparatorClicked({ example: "sep-string", label: item.label })}
      />
      <p className="mt-3 text-xs text-cl-text-secondary">
        Clicked:{" "}
        {separatorClicked?.example === "sep-string" ? separatorClicked.label : "nothing yet"}
      </p>
      <Breadcrumb
        items={basicItems}
        separator={<ArrowIcon style={{ width: 16, height: 16 }} />}
        classes={{
          list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border border-none rounded text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary",
          separator: "text-cl-text-tertiary",
          link: "flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline",
        }}
        onItemClick={(item) => setSeparatorClicked({ example: "sep-arrow", label: item.label })}
      />
      <p className="mt-3 text-xs text-cl-text-secondary">
        Clicked:{" "}
        {separatorClicked?.example === "sep-arrow" ? separatorClicked.label : "nothing yet"}
      </p>
    </>
  );
}
