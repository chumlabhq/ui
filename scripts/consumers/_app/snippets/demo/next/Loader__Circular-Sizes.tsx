import { CircularLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-start sm:gap-10">
      {
        [16, 24, 40, 64].map((s) => (
          <div key={s} className="flex flex-col items-center gap-3">
            <div className="flex h-16 items-center">
              <CircularLoader size={s} aria-label={`Loading, ${s}px circular`} />
            </div>
            <span className="text-xs font-medium text-cl-text-tertiary">
              {s}px
            </span>
          </div>
        ))
      }
    </div>
  );
}
