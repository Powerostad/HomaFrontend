import { Field } from "../../../../src/components/ui/field";
import { Input } from "../../../../src/components/ui/input";
import { Textarea } from "../../../../src/components/ui/textarea";
import { Gallery } from "./Chrome";

export function Fields() {
  return (
    <Gallery title="فیلدها و فرم‌ها" description="برچسب، راهنما و پیام خطا با کنترل‌های اصلی ورود متن.">
      <div className="grid gap-5">
        <Field label="نام و نام خانوادگی">
          {(control) => <Input {...control} autoComplete="name" placeholder="نام و نام خانوادگی" />}
        </Field>
        <Field label="توضیحات" error="لطفاً توضیحات را وارد کنید.">
          {(control) => <Textarea {...control} rows={2} placeholder="در مورد فضای خود بنویسید" />}
        </Field>
      </div>
    </Gallery>
  );
}
