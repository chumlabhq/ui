import { LinearLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="flex flex-col gap-6 w-full max-w-xs sm:max-w-md">
      {
        [2, 4, 8].map((h) => (
          <div key={h} className="flex flex-col gap-2">
            <span className="text-xs font-medium text-cl-text-tertiary">
              {h}px
            </span>
            <LinearLoader
              trackColor="var(--cl-bg-track)"
              height={h}
              aria-label={`Loading, ${h}px bar`}
            />
          </div>
        ))
      }
    </div>
  );
}
