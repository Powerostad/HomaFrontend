import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "../../../../src/components/ui/input-otp";
import { Field } from "../../../../src/components/ui/field";
import { Page, Sample } from "./Chrome";

export default function BoardOTP() {
  return (
    <Page
      title="کد یک‌بارمصرف"
      description="ورودی کد از الگوی ورود استفاده می‌کند: شش رقم، صفحه‌کلید عددی، تکمیل خودکار کد پیامکی و جهت چپ‌به‌راست."
    >
      <Sample label="InputOTP · six digits from AuthModal test">
        <Field label="کد تایید">
          {(control) => (
            <InputOTP
              {...control}
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              placeholder="• • • • • •"
              defaultValue="۱۲۳۴۵۶"
            >
              <InputOTPGroup dir="ltr">
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          )}
        </Field>
      </Sample>
    </Page>
  );
}
