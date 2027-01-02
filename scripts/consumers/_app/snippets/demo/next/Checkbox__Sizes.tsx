"use client";

import { useState } from "react";
import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  const [sizeXs, setSizeXs] = useState(true);
  const [sizeSm, setSizeSm] = useState(true);
  const [sizeMd, setSizeMd] = useState(true);
  const [sizeLg, setSizeLg] = useState(true);
  const [sizeXl, setSizeXl] = useState(true);
  const [size28, setSize28] = useState(true);
  return (
    <div className="flex flex-wrap items-end gap-4">
      {
        [
          { s: "xs" as const, val: sizeXs, set: setSizeXs },
          { s: "sm" as const, val: sizeSm, set: setSizeSm },
          { s: "md" as const, val: sizeMd, set: setSizeMd },
          { s: "lg" as const, val: sizeLg, set: setSizeLg },
          { s: "xl" as const, val: sizeXl, set: setSizeXl }
        ].map(({ s, val, set }) => (
          <div key={s} className="flex flex-col items-center">
            <Checkbox
              id={`checkbox-size-${s}`}
              aria-label={s}
              checked={val}
              onCheckedChange={set}
              size={s}
              shape="rounded"
            />
            <label
              htmlFor={`checkbox-size-${s}`}
              className="mt-2 cursor-pointer text-xs font-medium text-cl-text-tertiary"
            >
              {s}
            </label>
          </div>
        ))
      }
      <div className="flex flex-col items-center">
        <Checkbox
          id="checkbox-size-28"
          aria-labelledby="checkbox-size-custom"
          checked={size28}
          onCheckedChange={setSize28}
          size={28}
          shape="rounded"
        />
        <label
          id="checkbox-size-custom"
          htmlFor="checkbox-size-28"
          className="mt-2 cursor-pointer text-xs font-medium text-cl-text-tertiary"
        >
          28px
        </label>
      </div>
    </div>
  );
}
