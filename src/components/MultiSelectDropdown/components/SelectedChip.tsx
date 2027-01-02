import { memo } from "react";
import type { MultiSelectOption, MultiSelectDropdownClasses } from "../utils/types.js";
import { XIcon } from "../utils/icons.js";
import { CHIP_REMOVE_STYLE } from "../../../utils/isBrowser.js";

export const SelectedChip = memo(function SelectedChip({
  option,
  classes,
  onRemove,
  disabled,
}: {
  option: MultiSelectOption;
  classes: Required<MultiSelectDropdownClasses>;
  onRemove: (value: string) => void;
  disabled?: boolean;
}) {
  const content = option.selectedContent || option.content || option.label;
  return (
    <span className={classes?.chip || undefined}>
      {/* Text takes its direction from itself, so a Latin label truncated in a
          right-to-left page loses its end ("Unite…"), not its start. Nodes
          are left as given; their author decides their direction. */}
      <span
        className="truncate"
        aria-hidden="true"
        dir={typeof content === "string" ? "auto" : undefined}
      >
        {content}
      </span>
      <button
        type="button"
        disabled={disabled}
        className={classes?.chipRemoveTrigger || undefined}
        style={CHIP_REMOVE_STYLE}
        aria-label={`Remove ${option.label}`}
        onClick={() => onRemove(option.value)}
      >
        <XIcon className="w-3.5 h-3.5" />
      </button>
    </span>
  );
});
