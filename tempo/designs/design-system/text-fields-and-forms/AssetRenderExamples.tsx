import { createElement } from "react";
import { useForm } from "react-hook-form";
import { I18nextProvider } from "react-i18next";
import { Command, CommandInput, CommandList, CommandDialog } from "../../../../src/components/ui/command";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../../../src/components/ui/form";
import { Field } from "../../../../src/components/ui/field";
import { Input } from "../../../../src/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../../../../src/components/ui/input-otp";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../src/components/ui/select";
import { PartnershipFields } from "../../../../src/pages/Collaboration/PartnershipFields";
import { createPublicI18n } from "../../../../src/seo/i18n";

export function FieldAssetPreview() {
  return (
    <Field id="preview-name" label="نام اتاق" description="نامی کوتاه وارد کنید.">
      {(control) => <Input {...control} dir="auto" placeholder="پذیرایی" />}
    </Field>
  );
}

export function SelectAssetPreview({ className }: { className?: string } = {}) {
  return (
    <Select defaultValue="furniture">
      {createElement(SelectTrigger, { className }, createElement(SelectValue, null))}
      {createElement(SelectContent, null,
        createElement(SelectItem, { value: "furniture" }, "مبلمان و راحتی"),
        createElement(SelectItem, { value: "lighting" }, "روشنایی و لوستر"),
        createElement(SelectItem, { value: "rug" }, "فرش و کفپوش"),
        createElement(SelectItem, { value: "decor" }, "اکسسوری و دکوراتیو"),
        createElement(SelectItem, { value: "other" }, "سایر موارد"),
      )}
    </Select>
  );
}

export function CommandDialogAssetPreview() {
  return (
    <CommandDialog open>
      <CommandInput />
      <CommandList />
    </CommandDialog>
  );
}

export function CommandAssetPreview() {
  return (
    <Command>
      <CommandInput />
      <CommandList />
    </Command>
  );
}

export function InputOTPAssetPreview() {
  return (
    <InputOTP maxLength={6} inputMode="numeric" autoComplete="one-time-code" dir="ltr" placeholder="• • • • • •" defaultValue="۱۲۳۴۵۶">
      <InputOTPGroup dir="ltr">
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  );
}

type PartnershipForm = { shopName: string };

export function FormAssetPreview() {
  const form = useForm<PartnershipForm>({ defaultValues: { shopName: "" } });
  return (
    <Form {...form}>
      <form className="w-full max-w-sm">
        <FormField
          control={form.control}
          name="shopName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>نام فروشگاه / برند</FormLabel>
              <FormControl><Input {...field} placeholder="مثلاً مبلمان آریا" /></FormControl>
              <FormDescription>نام فروشگاه یا برند</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}

export function PartnershipFieldsAssetPreview() {
  return (
    <I18nextProvider i18n={createPublicI18n()}>
      <form><PartnershipFields /></form>
    </I18nextProvider>
  );
}
