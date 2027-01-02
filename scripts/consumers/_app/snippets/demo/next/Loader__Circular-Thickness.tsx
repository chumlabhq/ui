import { CircularLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-start sm:gap-10">
      {
        [
          { thickness: 1, label: "Thin (1)" },
          { thickness: 2, label: "Normal (2)" },
          { thickness: 4, label: "Thick (4)" },
          { thickness: 6, label: "Extra thick (6)" }
        ].map(({ thickness, label }) => (
          <div key={label} className="flex flex-col items-center gap-3">
            <CircularLoader
              size={40}
              thickness={thickness}
              aria-label={`Loading, ${label.toLowerCase()}`}
            />
            <span className="text-xs font-medium text-cl-text-tertiary">
              {label}
            </span>
          </div>
        ))
      }
    </div>
  );
}
