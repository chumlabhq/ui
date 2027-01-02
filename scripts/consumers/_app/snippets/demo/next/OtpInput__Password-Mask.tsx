import { OtpInput } from "@chumlab/ui/otp-input";

export default function OtpInputExample() {
  return (
    <OtpInput inputType="password" label="PIN" classes={{ input: "text-4xl" }} />
  );
}
