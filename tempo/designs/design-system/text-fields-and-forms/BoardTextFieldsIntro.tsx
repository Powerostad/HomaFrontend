import { createElement } from "react";
import { Field } from "../../../../src/components/ui/field";
import { Input } from "../../../../src/components/ui/input";
import { Label } from "../../../../src/components/ui/label";
import { Textarea } from "../../../../src/components/ui/textarea";
import { Page, Sample } from "./Chrome";

export default function BoardTextFieldsIntro() {
  return (
    <Page
      title="فیلدهای متنی"
      description="فیلدها از برچسب پایدار، کنترل بومی و پیام راهنما یا خطا ساخته می‌شوند. متن placeholder فقط نمونه‌ای از مقدار است."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Sample label="Field · input with description">
          <Field label="نام اتاق" description="نامی کوتاه وارد کنید.">
            {(control) => <Input {...control} placeholder="پذیرایی" />}
          </Field>
        </Sample>
        <Sample label="Label + Input · required">
          <div className="grid gap-2">
            {createElement(Label, {}, "نام فروشگاه / برند")}
            <Input id="required-name" required placeholder="مثلاً مبلمان آریا" />
          </div>
        </Sample>
        <Sample label="Input · invalid">
          <Field id="invalid-name" label="نام اتاق" error="نام اتاق را وارد کنید.">
            {(control) => <Input {...control} dir="auto" placeholder="پذیرایی" />}
          </Field>
        </Sample>
        <Sample label="Textarea · guided note">
          <Field label="توضیحات">
            {(control) => <Textarea {...control} rows={3} maxLength={2000} />}
          </Field>
        </Sample>
        <Sample label="Textarea · studio message">
          <Field label="پیام">
            {(control) => <Textarea {...control} rows={2} />}
          </Field>
        </Sample>
      </div>
    </Page>
  );
}
