import { CircularLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-start sm:gap-10">
      <div className="flex flex-col items-center gap-3">
        <CircularLoader
          size={32}
          className="text-cl-text"
          aria-label="Loading, default track"
        />
        <span className="text-xs font-medium text-cl-text-tertiary">Default track</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <CircularLoader
          size={32}
          className="text-cl-text"
          trackColor="color-mix(in srgb, var(--cl-accent) 45%, transparent)"
          aria-label="Loading, accent track"
        />
        <span className="text-xs font-medium text-cl-text-tertiary">Accent track</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <CircularLoader
          size={32}
          className="text-cl-accent"
          trackColor="color-mix(in srgb, var(--cl-text) 30%, transparent)"
          aria-label="Loading, neutral track"
        />
        <span className="text-xs font-medium text-cl-text-tertiary">Neutral track</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <CircularLoader
          size={32}
          className="text-cl-error"
          trackColor="color-mix(in srgb, var(--cl-error) 40%, transparent)"
          aria-label="Loading, error track"
        />
        <span className="text-xs font-medium text-cl-text-tertiary">Error track</span>
      </div>
    </div>
  );
}
