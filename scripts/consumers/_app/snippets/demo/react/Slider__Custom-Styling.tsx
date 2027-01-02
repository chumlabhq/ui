import { Slider } from "@chumlab/ui/slider";

export default function SliderExample() {
  return (
    <div className="flex flex-col gap-6 w-full sm:max-w-sm">
      <div className="space-y-1">
        <span id="slider-demo-style-rect" className="text-xs font-medium text-cl-text-tertiary">
          Rounded rectangle thumb
        </span>
        <Slider
          aria-labelledby="slider-demo-style-rect"
          defaultValue={60}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-cl-accent data-[invalid]:bg-cl-error",
            thumb: "absolute rounded-cl-md bg-cl-accent shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab focus-visible:ring-offset-cl-bg",
          }}
        />
      </div>
      <div className="space-y-1">
        <span id="slider-demo-style-tall" className="text-xs font-medium text-cl-text-tertiary">
          Tall track (12px)
        </span>
        <Slider
          aria-labelledby="slider-demo-style-tall"
          defaultValue={45}
          classes={{
            root: "flex flex-col gap-2 w-full",
            label: "text-sm font-medium text-cl-text",
            description: "text-xs text-cl-text-secondary",
            // The control's height is the track's: h-3! beats the 6px
            // inline default, and the groove, fill and thumb all centre
            // on it. The gradient mirrors in RTL.
            track: "rounded-full bg-cl-bg-track",
            range: "rounded-full bg-linear-to-r rtl:bg-linear-to-l from-cl-accent/40 to-cl-accent",
            // The accent rim is the thumb's edge: white on the light card is 1.05:1.
            thumb: "absolute rounded-full bg-white border-2 border-cl-accent data-[invalid]:border-cl-error shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent focus-visible:ring-offset-2 hover:shadow-lg cursor-grab data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed data-[loading]:cursor-wait focus-visible:ring-offset-cl-bg",
            control: "h-3!",
          }}
        />
      </div>
    </div>
  );
}
