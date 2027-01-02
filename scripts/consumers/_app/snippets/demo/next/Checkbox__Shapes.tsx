"use client";

import { useState } from "react";
import { Checkbox } from "@chumlab/ui/checkbox";

export default function CheckboxExample() {
  const [shapeSquare, setShapeSquare] = useState(true);
  const [shapeRounded, setShapeRounded] = useState(true);
  const [shapeCircle, setShapeCircle] = useState(true);
  return (
    <div className="flex flex-wrap items-center gap-4">
      {
        [
          { sh: "square" as const, val: shapeSquare, set: setShapeSquare },
          { sh: "rounded" as const, val: shapeRounded, set: setShapeRounded },
          { sh: "circle" as const, val: shapeCircle, set: setShapeCircle }
        ].map(({ sh, val, set }) => (
          <div key={sh} className="flex flex-col items-center">
            <Checkbox
              id={`checkbox-shape-${sh}`}
              aria-label={sh}
              checked={val}
              onCheckedChange={set}
              size="lg"
              shape={sh}
            />
            <label
              htmlFor={`checkbox-shape-${sh}`}
              className="mt-2 cursor-pointer text-xs font-medium text-cl-text-tertiary"
            >
              {sh}
            </label>
          </div>
        ))
      }
    </div>
  );
}
