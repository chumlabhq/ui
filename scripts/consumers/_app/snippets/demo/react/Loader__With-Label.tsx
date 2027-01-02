import { CircularLoader, DotLoader, PulseLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="flex flex-col items-start gap-6">
      <div role="status" className="flex items-center gap-3">
        <div className="flex w-8 shrink-0 justify-center">
          <CircularLoader size={20} aria-hidden />
        </div>
        <span className="text-sm text-cl-text-secondary">Loading...</span>
      </div>
      <div role="status" className="flex items-center gap-3">
        <div className="flex w-8 shrink-0 justify-center">
          <DotLoader size={6} aria-hidden />
        </div>
        <span className="text-sm text-cl-text-secondary">Typing</span>
      </div>
      <div role="status" className="flex items-center gap-3">
        <div className="flex w-8 shrink-0 justify-center">
          <PulseLoader size={32} aria-hidden />
        </div>
        <span className="text-sm text-cl-text-secondary">Please wait...</span>
      </div>
    </div>
  );
}
