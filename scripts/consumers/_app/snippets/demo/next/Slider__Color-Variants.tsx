import { Slider } from "@chumlab/ui/slider";

export default function SliderExample() {
  return (
    <div className="flex flex-col gap-6 w-full sm:max-w-sm">
      {
        [
          { range: "bg-cl-success", thumb: "border-cl-success focus-visible:ring-cl-success", name: "Emerald", val: 65 },
          { range: "bg-rose-500", thumb: "border-rose-500 focus-visible:ring-rose-500", name: "Rose", val: 45 },
          { range: "bg-cl-warning", thumb: "border-cl-warning focus-visible:ring-cl-warning", name: "Amber", val: 80 },
          { range: "bg-cyan-500", thumb: "border-cyan-500 focus-visible:ring-cyan-500", name: "Cyan", val: 30 }
        ].map(({ range: rangeCls, thumb: thumbCls, name, val }) => (
          <div key={name} className="space-y-1">
            <span
              id={`slider-demo-color-${name}`}
              className="text-xs font-medium text-cl-text-tertiary"
            >
              {name}
            </span>
            <Slider
              defaultValue={val}
              aria-labelledby={`slider-demo-color-${name}`}
              classes={{
                root: "flex flex-col gap-2 w-full",
                label: "text-sm font-medium text-cl-text",
                description: "text-xs text-cl-text-secondary",
                track: "rounded-full bg-cl-bg-track",
                range: `rounded-full ${rangeCls}`,
                thumb: `absolute rounded-full bg-white border-2 ${thumbCls} shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 hover:shadow-lg cursor-grab focus-visible:ring-offset-cl-bg`,
              }}
            />
          </div>
        ))
      }
    </div>
  );
}
