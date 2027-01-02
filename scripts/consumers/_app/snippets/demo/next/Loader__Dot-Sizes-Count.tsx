import { DotLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:items-start sm:gap-10">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-4 items-center">
          <DotLoader size={6} gap={3} aria-label="Loading, small dots" />
        </div>
        <span className="text-xs font-medium text-cl-text-tertiary">Small</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-4 items-center">
          <DotLoader aria-label="Loading, default dots" />
        </div>
        <span className="text-xs font-medium text-cl-text-tertiary">Default</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-4 items-center">
          <DotLoader size={14} gap={6} aria-label="Loading, large dots" />
        </div>
        <span className="text-xs font-medium text-cl-text-tertiary">Large</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-4 items-center">
          <DotLoader count={5} aria-label="Loading, five dots" />
        </div>
        <span className="text-xs font-medium text-cl-text-tertiary">5 dots</span>
      </div>
    </div>
  );
}
