import { LinearLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="flex flex-col gap-4 w-full max-w-xs sm:max-w-md">
      <LinearLoader
        className="text-cl-accent"
        trackColor="var(--cl-accent-bg)"
        aria-label="Loading, accent linear"
      />
      <LinearLoader
        className="text-cl-success"
        trackColor="var(--cl-success-bg)"
        aria-label="Loading, success linear"
      />
      <LinearLoader
        className="text-cl-error"
        trackColor="var(--cl-error-bg)"
        aria-label="Loading, error linear"
      />
    </div>
  );
}
