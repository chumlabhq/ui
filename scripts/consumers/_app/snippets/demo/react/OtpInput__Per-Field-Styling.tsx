import { OtpInput } from "@chumlab/ui/otp-input";

export default function OtpInputExample() {
  return (
    <OtpInput
      length={4}
      inputClassNames={
        [
          "w-12 h-12 text-center text-lg font-semibold border-2 rounded-cl-lg transition-all focus:outline-none bg-cl-bg-panel border-cl-error text-cl-error focus-visible:border-cl-error focus-visible:ring-4 focus-visible:ring-cl-error/40",
          "w-12 h-12 text-center text-lg font-semibold border-2 rounded-cl-lg transition-all focus:outline-none bg-cl-warning border-cl-warning text-cl-on-warning focus-visible:border-cl-warning focus-visible:ring-4 focus-visible:ring-cl-warning/40",
          "w-12 h-12 text-center text-lg font-semibold border-2 rounded-cl-lg transition-all focus:outline-none bg-cl-bg-panel border-cl-success text-cl-success focus-visible:border-cl-success focus-visible:ring-4 focus-visible:ring-cl-success/40",
          "w-12 h-12 text-center text-lg font-semibold border-2 rounded-cl-lg transition-all focus:outline-none bg-cl-bg-panel border-cl-border-input-focus text-cl-accent focus-visible:border-cl-border-input-focus focus-visible:ring-4 focus-visible:ring-cl-accent/40"
        ]
      }
      classes={{ control: "flex items-center gap-2" }}
    />
  );
}
