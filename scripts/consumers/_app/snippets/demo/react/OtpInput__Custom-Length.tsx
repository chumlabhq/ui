import { OtpInput } from "@chumlab/ui/otp-input";

export default function OtpInputExample() {
  return (
    <>
      <OtpInput length={4} />
      <OtpInput length={6} />
      <OtpInput
        length={8}
        classes={{
          control: "gap-1 sm:gap-2",
          input: "w-9 h-9 sm:w-12 sm:h-12 pointer-coarse:h-11",
        }}
      />
    </>
  );
}
