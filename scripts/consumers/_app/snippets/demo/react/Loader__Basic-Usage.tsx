import { CircularLoader, DotLoader, LinearLoader, PulseLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <>
      <div className="flex items-center gap-4">
        <CircularLoader aria-label="Loading, circular" />
        <div className="w-32 sm:w-40">
          <LinearLoader aria-label="Loading, linear" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <DotLoader aria-label="Loading, dots" />
        <PulseLoader aria-label="Loading, pulse" />
      </div>
    </>
  );
}
