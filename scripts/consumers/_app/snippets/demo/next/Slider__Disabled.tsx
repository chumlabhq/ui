import { Slider } from "@chumlab/ui/slider";

export default function SliderExample() {
  return (
    <div className="flex flex-col gap-6 w-full sm:max-w-sm">
      <Slider
        value={50}
        disabled
        classes={{
          root: "flex flex-col gap-2 w-full",
          label: "text-sm font-medium text-cl-text",
          description: "text-xs text-cl-text-secondary",
          track: "rounded-full bg-cl-bg-track",
          range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
          // The accent rim is the thumb's edge: white on the light card is 1.05:1.
          thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
        }}
        aria-label="Volume"
      />
      <span id="slider-demo-disabled-range" hidden>Price range</span>
      <Slider
        value={[20, 80]}
        disabled
        classes={{
          root: "flex flex-col gap-2 w-full",
          label: "text-sm font-medium text-cl-text",
          description: "text-xs text-cl-text-secondary",
          track: "rounded-full bg-cl-bg-track",
          range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
          // The accent rim is the thumb's edge: white on the light card is 1.05:1.
          thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
        }}
        aria-labelledby="slider-demo-disabled-range"
      />
    </div>
  );
}
