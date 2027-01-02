import { ResizablePanel } from "@chumlab/ui/resizable-panel";

const handleClass = (_color: string, vertical = false) => {
  void _color;
  return `${vertical ? "start-2 end-2 w-auto" : "inset-y-2 h-auto"} rounded-full bg-cl-border-input hover:bg-cl-border-input-hover data-[resizing]:bg-cl-accent transition-colors motion-reduce:transition-none`;
};

export default function ResizablePanelExample() {
  return (
    <ResizablePanel
      defaultValue={280}
      minValue={150}
      maxValue={450}
      className="h-40 max-w-full rounded-cl-md"
      classes={{
        root: "bg-cl-bg-elevated border border-cl-border",
        handle: handleClass("blue"),
      }}
    >
      <div className="p-4">
        <p className="font-medium text-cl-text">Merged classes</p>
        <p className="text-xs mt-2 font-mono break-all text-cl-text-tertiary">
          <bdi>className=&quot;h-40 max-w-full rounded-cl-md&quot; + classes.root</bdi>
        </p>
      </div>
    </ResizablePanel>
  );
}
