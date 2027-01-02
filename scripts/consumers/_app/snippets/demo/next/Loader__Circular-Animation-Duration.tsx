import { CircularLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="grid grid-cols-3 gap-4 sm:flex sm:flex-wrap sm:items-start sm:gap-10">
      {
        [
          { animationDuration: 2000, label: "Slow (2s)" },
          { animationDuration: 750, label: "Normal (0.75s)" },
          { animationDuration: 350, label: "Fast (0.35s)" }
        ].map(({ animationDuration, label }) => (
          <div key={label} className="flex flex-col items-center gap-3">
            <CircularLoader
              size={32}
              animationDuration={animationDuration}
              aria-label={`Loading, ${label.toLowerCase()}`}
            />
            <span className="text-center text-xs font-medium text-cl-text-tertiary">
              {label}
            </span>
          </div>
        ))
      }
    </div>
  );
}
