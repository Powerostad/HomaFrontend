import { InputOTPAssetPreview, PartnershipFieldsAssetPreview, SelectAssetPreview } from "./AssetRenderExamples";
import { Page, Sample } from "./Chrome";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../../../../src/components/ui/input-otp";
import { Input } from "../../../../src/components/ui/input";
import { Textarea } from "../../../../src/components/ui/textarea";

function AuthOTPBefore() {
  return (
    <div className="grid gap-2">
      <span className="text-[11px] text-content-secondary">reimplemented for display</span>
      <label htmlFor="auth-otp-before">کد تایید</label>
      <input id="auth-otp-before" type="text" inputMode="numeric" autoComplete="one-time-code" placeholder="• • • • • •" required dir="ltr" className="w-full h-14 bg-white/20 border border-white/40 rounded-[var(--radius-sm)] focus:outline-none focus:bg-white/40 focus:border-white/60 transition-all duration-300 text-center pr-12 pl-4 text-[24px] font-bold tracking-[0.5em]" />
    </div>
  );
}

function PartnershipTarget() {
  return (
    <div className="grid gap-5">
      <span className="text-[11px] text-content-secondary">reimplemented for display</span>
      <SelectAssetPreview className="border-subtle" />
      <Textarea name="description" rows={3} className="border-subtle" />
    </div>
  );
}

function InputOTPBorderProposal() {
  return (
    <InputOTP maxLength={6} inputMode="numeric" autoComplete="one-time-code" dir="ltr" defaultValue="۱۲۳۴۵۶">
      <InputOTPGroup dir="ltr">
        <InputOTPSlot index={0} className="border-subtle" />
        <InputOTPSlot index={1} className="border-subtle" />
        <InputOTPSlot index={2} className="border-subtle" />
        <InputOTPSlot index={3} className="border-subtle" />
        <InputOTPSlot index={4} className="border-subtle" />
        <InputOTPSlot index={5} className="border-subtle" />
      </InputOTPGroup>
    </InputOTP>
  );
}

export default function BoardDesignSystemDebt() {
  return (
    <Page
      title="Design System Debt"
      description="The other storyboards on this canvas depict the target end-state. This one lists the code changes that get there. Prod is deliberately NOT touched in this pass. The tiles marked ‘reimplemented for display’ are local comparison sketches, not production components."
    >
      <div className="grid gap-5">
        <div className="grid gap-4 rounded-lg border border-border-subtle p-5">
          <div>
            <h2 className="text-lg font-semibold">OTP flow uses a native input while InputOTP is available</h2>
            <p className="text-sm text-content-secondary">Evidence: src/components/AuthModal.tsx:790-807; src/components/ui/input-otp.tsx:9-25.</p>
            <p className="text-sm"><strong>Fix ·</strong> Evaluate the segmented control only after preserving digit normalization, SMS autofill, focus/ref behavior, retry state, and loading state.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Sample label="Before · AuthModal input">
              <AuthOTPBefore />
            </Sample>
            <Sample label="After proposal · InputOTP">
              <InputOTPAssetPreview />
            </Sample>
          </div>
        </div>

        <div className="grid gap-4 rounded-lg border border-border-subtle p-5">
          <div>
            <h2 className="text-lg font-semibold">PartnershipFields has native select and textarea controls</h2>
            <p className="text-sm text-content-secondary">Evidence: src/pages/Collaboration/PartnershipFields.tsx:42-56.</p>
            <p className="text-sm"><strong>Fix ·</strong> Evaluate Select and Textarea while keeping the existing field names, native form submission contract, and option values.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Sample label="Before · production PartnershipFields">
              <PartnershipFieldsAssetPreview />
            </Sample>
            <Sample label="After proposal · shared primitives">
              <PartnershipTarget />
            </Sample>
          </div>
        </div>

        <div className="grid gap-4 rounded-lg border border-border-subtle p-5">
          <div>
            <h2 className="text-lg font-semibold">Default field border color is transparent</h2>
            <p className="text-sm text-content-secondary">Evidence: src/styles/globals.css:115-117 defines input as transparent; the production Input, Textarea, Select and InputOTP use border-input in src/components/ui/input.tsx:13, textarea.tsx:12, select.tsx:46 and input-otp.tsx:56.</p>
            <p className="text-sm"><strong>Fix ·</strong> Confirm that transparent default borders are intentional. If outlined controls are expected, use the existing border-subtle token and check disabled and dark states.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Sample label="Before · current primitives">
              <div className="grid gap-4">
                <Input placeholder="پذیرایی" />
                <Textarea rows={3} />
                <SelectAssetPreview />
                <InputOTPAssetPreview />
              </div>
            </Sample>
            <Sample label="After proposal · shared border token">
              <div className="grid gap-4">
                <Input placeholder="پذیرایی" className="border-subtle" />
                <Textarea rows={3} className="border-subtle" />
                <SelectAssetPreview className="border-subtle" />
                <InputOTPBorderProposal />
              </div>
            </Sample>
          </div>
        </div>

        <div className="grid gap-2 rounded-lg border border-border-subtle p-5">
          <h2 className="text-lg font-semibold">Form, Select, Calendar and Command have no production JSX callers</h2>
          <p className="text-sm text-content-secondary">Evidence: src/components/ui/form.tsx:19-20; select.tsx:13-17; calendar.tsx:10-18; command.tsx:16-54. A src/ caller scan found only definitions and wrappers for these components.</p>
          <p className="text-sm"><strong>Fix ·</strong> Keep them available as production primitives and document an integration only when a real form, date input, or command set needs them.</p>
        </div>
      </div>
    </Page>
  );
}
