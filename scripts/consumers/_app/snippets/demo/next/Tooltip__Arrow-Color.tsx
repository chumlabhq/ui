import { Button } from "@chumlab/ui/button";
import { Tooltip } from "@chumlab/ui/tooltip";

export default function TooltipExample() {
  return (
    <>
      <Tooltip
        content="Accent arrow"
        arrowColor="var(--cl-accent)"
        classes={{ content: "rounded-cl-md border-transparent px-3 py-2 text-sm text-cl-on-accent bg-cl-accent", arrow: "stroke-transparent" }}
      >
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Accent
        </Button>
      </Tooltip>
      <Tooltip
        content="Success arrow"
        arrowColor="var(--cl-success)"
        classes={{ content: "rounded-cl-md border-transparent px-3 py-2 text-sm text-cl-bg bg-cl-success", arrow: "stroke-transparent" }}
      >
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Success
        </Button>
      </Tooltip>
      <Tooltip
        content="Error arrow"
        arrowColor="var(--cl-error)"
        classes={{ content: "rounded-cl-md border-transparent px-3 py-2 text-sm text-cl-on-accent bg-cl-error", arrow: "stroke-transparent" }}
      >
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Error
        </Button>
      </Tooltip>
      <Tooltip content="Default content, colored arrow only" arrowColor="var(--cl-accent)">
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Arrow Only
        </Button>
      </Tooltip>
    </>
  );
}
