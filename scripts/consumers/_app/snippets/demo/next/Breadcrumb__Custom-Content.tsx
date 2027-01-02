"use client";

import { useState } from "react";
import { Breadcrumb } from "@chumlab/ui/breadcrumb";

export default function BreadcrumbExample() {
  const [contentClicked, setContentClicked] = useState("nothing yet");
  return (
    <>
      <Breadcrumb
        items={
          [
            { id: "home", label: "Home" },
            {
              id: "status",
              label: "Status",
              content: (
                <span className="flex items-center gap-1.5">
                  Status{" "}
                  <span
                    className={"inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-cl-success-bg text-cl-text"}
                  >
                    Active
                  </span>
                </span>
              )
            },
            {
              id: "details",
              label: "Details",
              content: (
                <span className="flex items-center gap-1.5">
                  Details{" "}
                  <span
                    className={"inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-cl-accent-bg text-cl-accent-hover"}
                  >
                    New
                  </span>
                </span>
              )
            },
            { id: "current", label: "Overview" }
          ]
        }
        classes={{
          list: "flex flex-wrap items-center gap-1 pointer-coarse:gap-y-4",
          item: "flex items-center gap-1 px-2 py-1 text-sm transition-colors cursor-pointer bg-transparent border border-none rounded text-cl-text-tertiary hover:text-cl-text hover:bg-cl-bg-hover data-[state=active]:font-medium data-[state=active]:text-cl-text data-[state=active]:cursor-default data-[state=active]:hover:bg-transparent data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-transparent data-[disabled]:hover:text-cl-text-tertiary",
          separator: "text-cl-text-tertiary",
          link: "flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors text-cl-accent hover:text-cl-accent hover:underline",
        }}
        onItemClick={(item) => setContentClicked(item.label)}
      />
      <p className="mt-3 text-xs text-cl-text-secondary">Clicked: {contentClicked}</p>
    </>
  );
}
