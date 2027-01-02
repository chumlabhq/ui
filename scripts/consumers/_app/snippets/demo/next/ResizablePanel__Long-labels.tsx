import { ResizablePanel } from "@chumlab/ui/resizable-panel";

export default function ResizablePanelExample() {
  return (
    <ResizablePanel
      defaultValue={260}
      minValue={160}
      maxValue={480}
      classes={{ root: "h-48 max-w-full rounded-cl-md border border-cl-border bg-cl-bg-elevated" }}
    >
      <div
        tabIndex={0}
        role="region"
        aria-label="Release notes"
        className="h-full overflow-y-auto rounded-cl-md p-4 text-sm text-cl-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cl-accent"
      >
        Release notes for version 4.2: saved filters now sync across devices, exports include hidden columns when you ask for them, and the activity feed groups repeated edits by the same person into a single entry.
      </div>
    </ResizablePanel>
  );
}
