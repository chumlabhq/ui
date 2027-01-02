import { CircularLoader, DotLoader, LinearLoader, PulseLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-start sm:gap-10">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-10 items-center">
          <CircularLoader size={32} aria-label="Loading, circular variant" />
        </div>
        <span className="text-xs font-medium text-cl-text-tertiary">Circular</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-10 w-32 items-center sm:w-40">
          <LinearLoader trackColor="var(--cl-bg-track)" aria-label="Loading, linear variant" />
        </div>
        <span className="text-xs font-medium text-cl-text-tertiary">Linear</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-10 items-center">
          <DotLoader aria-label="Loading, dot variant" />
        </div>
        <span className="text-xs font-medium text-cl-text-tertiary">Dot</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-10 items-center">
          <PulseLoader aria-label="Loading, pulse variant" />
        </div>
        <span className="text-xs font-medium text-cl-text-tertiary">Pulse</span>
      </div>
    </div>
  );
}
