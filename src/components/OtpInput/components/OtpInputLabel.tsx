import type { OtpInputLabelProps } from "../utils/types.js";

const OtpInputLabel = ({
  label,
  required = false,
  htmlFor,
  id,
  className,
}: OtpInputLabelProps) => {
  return (
    <label id={id} htmlFor={htmlFor} className={className}>
      {label}
      {required && <span aria-hidden="true"> *</span>}
    </label>
  );
};

OtpInputLabel.displayName = "OtpInputLabel";

export { OtpInputLabel };
