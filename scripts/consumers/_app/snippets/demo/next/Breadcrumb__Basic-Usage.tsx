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
  const [basicClicked, setBasicClicked] = useState("nothing yet");
  return (
    <>
      <Breadcrumb items={basicItems} onItemClick={(item) => setBasicClicked(item.label)} />
      <p className="mt-3 text-xs text-cl-text-secondary">Clicked: {basicClicked}</p>
    </>
  );
}
