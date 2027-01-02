"use client";

import { useState } from "react";
import { Slider, type SliderMark } from "@chumlab/ui/slider";

const ratingMarks: SliderMark[] = [
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 5, label: "5" },
];

const tempMarks: SliderMark[] = [
  { value: 16, label: "16\u00b0C" },
  { value: 20, label: "20\u00b0C" },
  { value: 24, label: "24\u00b0C" },
  { value: 28, label: "28\u00b0C" },
  { value: 32, label: "32\u00b0C" },
];

export default function SliderExample() {
  const [temp, setTemp] = useState(22);
  return (
    <div className="flex flex-col gap-12 w-full sm:max-w-md px-4">
      <div className="flex flex-col gap-2">
        <span
          id="slider-demo-marks-default"
          className="text-xs font-medium text-cl-text-tertiary"
        >
          Default marks with labels
        </span>
        <Slider
          aria-labelledby="slider-demo-marks-default"
          value={temp}
          onValueChange={(v) => setTemp(v as number)}
          min={16}
          max={32}
          step={1}
          marks={tempMarks}
          showTooltip
          formatTooltip={(v) => `${v}\u00b0C`}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
        />
        <div className="text-xs text-cl-text-secondary rtl:text-right" dir="auto">
          {`Temperature: ${temp}\u00b0C`}
        </div>
      </div>
      <div className="space-y-1">
        <span
          id="slider-demo-marks-large"
          className="text-xs font-medium text-cl-text-tertiary"
        >
          Large dots (10px)
        </span>
        <Slider
          aria-labelledby="slider-demo-marks-large"
          defaultValue={50}
          marks={
            [
              { value: 0, label: "0" },
              { value: 25, label: "25" },
              { value: 50, label: "50" },
              { value: 75, label: "75" },
              { value: 100, label: "100" }
            ]
          }
          markDotSize={10}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
        />
      </div>
      <div className="space-y-1">
        <span id="slider-demo-marks-dots" className="text-xs font-medium text-cl-text-tertiary">
          Dots only (no labels)
        </span>
        <Slider
          aria-labelledby="slider-demo-marks-dots"
          defaultValue={60}
          marks={[0, 20, 40, 60, 80, 100].map((v) => ({ value: v }))}
          showMarkLabels={false}
          markDotSize={8}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
        />
      </div>
      <div className="space-y-1">
        <span
          id="slider-demo-marks-solid"
          className="text-xs font-medium text-cl-text-tertiary"
        >
          Solid filled dots
        </span>
        <Slider
          aria-labelledby="slider-demo-marks-solid"
          defaultValue={3}
          min={1}
          max={5}
          step={1}
          marks={ratingMarks}
          markDotSize={10}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
            // border-0 drops the default ring; the fill alone is the dot.
            // Active dots are solid text colour: it reads on the accent
            // fill and on the card in both themes, where white was lost
            // on the light card and needed a rim that made it a ring.
            mark: "rounded-full border-0 bg-cl-border-input data-[state=active]:bg-cl-text",
          }}
        />
      </div>
      <div className="space-y-1">
        <span
          id="slider-demo-marks-ticks"
          className="text-xs font-medium text-cl-text-tertiary"
        >
          Custom renderMark (line ticks)
        </span>
        <Slider
          aria-labelledby="slider-demo-marks-ticks"
          defaultValue={50}
          step={10}
          marks={
            [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((v) => ({
              value: v,
              label: v % 20 === 0 ? String(v) : undefined
            }))
          }
          renderMark={
            ({ isActive }) => (
              // On the fill a mark is white in both themes, as the default
              // marks are (their dark #edeff4 is a shade off white), so the
              // snippet needs no dark-theme override; cl-on-accent is
              // near-black in dark and read as a hole. The accent ring
              // keeps the part past the groove off the light card.
              <div
                className={isActive ? "bg-white ring-1 ring-cl-accent" : "bg-cl-border-input"}
                style={{ width: "2px", height: "10px", borderRadius: "1px" }}
              />
            )
          }
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
        />
      </div>
      <div className="space-y-1">
        <span
          id="slider-demo-marks-diamonds"
          className="text-xs font-medium text-cl-text-tertiary"
        >
          Custom renderMark (diamonds)
        </span>
        <Slider
          aria-labelledby="slider-demo-marks-diamonds"
          defaultValue={40}
          marks={[0, 25, 50, 75, 100].map((v) => ({ value: v, label: `${v}%` }))}
          renderMark={
            ({ isActive }) => (
              <div
                className={isActive ? "bg-white ring-1 ring-cl-accent" : "bg-cl-border-input"}
                style={{
                  width: "8px",
                  height: "8px",
                  // The mark wrapper already centres this on the track;
                  // a second translateY(-50%) lifted it off the groove.
                  transform: "rotate(45deg)"
                }}
              />
            )
          }
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
          }}
        />
      </div>
    </div>
  );
}
