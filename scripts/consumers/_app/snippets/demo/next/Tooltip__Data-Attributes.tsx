import { Button } from "@chumlab/ui/button";
import { Tooltip } from "@chumlab/ui/tooltip";

export default function TooltipExample() {
  return (
    <Tooltip content="The trigger's data-state is now open" asChild>
      <Button
        className="cursor-pointer px-4 py-2 rounded-cl-md font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 bg-cl-bg-hover text-cl-text hover:bg-cl-text/[0.14] border border-cl-border focus-visible:ring-cl-accent focus-visible:ring-offset-cl-bg data-[state=open]:border-cl-accent data-[state=open]:bg-cl-accent-bg"
      >
        Hover or focus me
      </Button>
    </Tooltip>
  );
}
