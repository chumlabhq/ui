import { Button } from "@chumlab/ui/button";
import { Tooltip } from "@chumlab/ui/tooltip";

const contentClassNameError = "rounded-cl-md border-transparent bg-cl-error shadow-lg px-3 py-2 text-sm text-cl-on-accent font-medium";

const contentClassNameWarning = "rounded-cl-md border-transparent bg-cl-warning shadow-lg px-3 py-2 text-sm text-cl-on-warning font-medium";

const contentClassNameSuccess = "rounded-cl-md border-transparent bg-cl-success shadow-lg px-3 py-2 text-sm text-cl-on-accent font-medium";

const contentClassNameInverted = "rounded-cl-md border-transparent bg-cl-text shadow-xl px-3 py-2 text-sm text-cl-bg";

export default function TooltipExample() {
  return (
    <>
      <Tooltip
        content="Inverted tooltip"
        classes={{ content: contentClassNameInverted, arrow: "fill-cl-text stroke-transparent" }}
      >
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Inverted
        </Button>
      </Tooltip>
      <Tooltip
        content="Success styled tooltip"
        classes={{ content: contentClassNameSuccess, arrow: "fill-cl-success stroke-transparent" }}
      >
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Success
        </Button>
      </Tooltip>
      <Tooltip
        content="Warning styled tooltip"
        classes={{ content: contentClassNameWarning, arrow: "fill-cl-warning stroke-transparent" }}
      >
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Warning
        </Button>
      </Tooltip>
      <Tooltip
        content="Error styled tooltip"
        classes={{ content: contentClassNameError, arrow: "fill-cl-error stroke-transparent" }}
      >
        <Button
          className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg"
        >
          Error
        </Button>
      </Tooltip>
    </>
  );
}
