"use client";

import { useState } from "react";
import { Checkbox } from "@chumlab/ui/checkbox";

const INDETERMINATE_ITEMS = ["Invoices", "Receipts", "Statements"] as const;

export default function CheckboxExample() {
  const [selectedItems, setSelectedItems] = useState<string[]>(["Invoices"]);
  const allSelected = selectedItems.length === INDETERMINATE_ITEMS.length;
  const someSelected = selectedItems.length > 0 && !allSelected;
  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        label="Select all documents"
        indeterminate={someSelected}
        checked={allSelected}
        onCheckedChange={
          () =>
          setSelectedItems(allSelected ? [] : [...INDETERMINATE_ITEMS])
        }
        size="md"
        shape="rounded"
      />
      <div className="flex flex-col gap-2 ps-7">
        {
          INDETERMINATE_ITEMS.map((item) => (
            <Checkbox
              key={item}
              label={item}
              checked={selectedItems.includes(item)}
              onCheckedChange={
                (on) =>
                setSelectedItems((prev) =>
                  on ? [...prev, item] : prev.filter((x) => x !== item),
                )
              }
              size="md"
              shape="rounded"
            />
          ))
        }
      </div>
    </div>
  );
}
