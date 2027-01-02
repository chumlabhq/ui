import { Button } from "@chumlab/ui/button";
import { CircularLoader, DotLoader, LinearLoader } from "@chumlab/ui/loader";

export default function LoaderExample() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-4">
        <Button
          type="button"
          className="inline-flex h-9 min-w-14 items-center justify-center gap-2 px-3 sm:px-4 text-sm font-medium rounded-cl-md bg-cl-bg-track text-cl-text cursor-not-allowed"
          disabled
          aria-busy
        >
          <CircularLoader size={16} className="text-current" aria-hidden />
          Saving...
        </Button>
        <Button
          type="button"
          className="inline-flex h-9 min-w-14 items-center justify-center gap-2 px-3 sm:px-4 text-sm font-medium rounded-cl-md bg-cl-text text-cl-bg cursor-not-allowed"
          disabled
          aria-busy
          aria-label="Loading results"
        >
          <DotLoader size={5} gap={3} className="text-current" aria-hidden />
        </Button>
        <Button
          type="button"
          className="inline-flex h-9 min-w-14 items-center justify-center gap-2 px-3 sm:px-4 text-sm font-medium rounded-cl-md bg-cl-text text-cl-bg cursor-not-allowed"
          disabled
          aria-busy
        >
          <CircularLoader size={16} className="text-current" aria-hidden />
          Processing
        </Button>
      </div>
      <div
        role="status"
        className="rounded-cl-lg p-8 flex flex-col items-center justify-center gap-3 border border-cl-border bg-cl-bg-elevated"
      >
        <CircularLoader size={36} thickness={3} aria-hidden />
        <p className="text-xs text-cl-text-secondary">Loading content...</p>
      </div>
      <div className="rounded-cl-lg border overflow-hidden border-cl-border">
        <LinearLoader
          height={3}
          trackColor="var(--cl-accent-bg)"
          borderRadius={0}
          aria-label="Loading card"
        />
        <div className="p-6 bg-cl-bg-elevated">
          <div className="h-4 w-32 sm:w-48 rounded bg-cl-bg-skeleton" />
          <div className="mt-2 h-3 w-48 sm:w-64 rounded bg-cl-bg-hover" />
        </div>
      </div>
      <div
        role="status"
        className="flex items-center gap-2 rounded-cl-md px-3 py-2 text-sm bg-cl-accent-surface border border-cl-accent text-cl-text"
      >
        <CircularLoader size={14} thickness={2} aria-hidden />
        Syncing your data...
      </div>
    </div>
  );
}
