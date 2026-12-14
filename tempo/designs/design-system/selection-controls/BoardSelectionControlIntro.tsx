import { Checkbox } from "../../../../src/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../../../../src/components/ui/radio-group";
import { Slider } from "../../../../src/components/ui/slider";
import { Switch } from "../../../../src/components/ui/switch";
import { Toggle } from "../../../../src/components/ui/toggle";
import { ControlRow, DemoCard, PageFrame, PageTitle } from "./Chrome";

export default function BoardSelectionControlIntro() {
  return (
    <PageFrame>
      <PageTitle
        title="کنترل‌های انتخاب"
        description="پنج primitive انتخاب در components/ui: چک‌باکس برای انتخاب مستقل، گروه رادیویی برای یک گزینه از مجموعه، سوییچ برای روشن یا خاموش‌کردن، Toggle برای دکمهٔ روشن/خاموش، و اسلایدر برای مقدار پیوسته."
      />
      <DemoCard label="نمونه‌های زنده">
        <ControlRow>
          <label className="flex items-center gap-3 text-sm" htmlFor="intro-terms">
            <Checkbox id="intro-terms" defaultChecked aria-label="پذیرش شرایط" />
            پذیرش شرایط
          </label>
          <label className="flex items-center gap-3 text-sm" htmlFor="intro-notifications">
            دریافت اعلان‌ها
            <Switch id="intro-notifications" defaultChecked aria-label="دریافت اعلان‌ها" />
          </label>
          <Toggle defaultPressed aria-label="نمایش ذخیره‌شده">ذخیره‌شده</Toggle>
        </ControlRow>
        <ControlRow>
          <RadioGroup defaultValue="cream" aria-label="رنگ پارچه" className="flex grid-cols-none gap-5">
            <label className="flex items-center gap-2 text-sm" htmlFor="intro-cream">
              <RadioGroupItem id="intro-cream" value="cream" /> کرم
            </label>
            <label className="flex items-center gap-2 text-sm" htmlFor="intro-olive">
              <RadioGroupItem id="intro-olive" value="olive" /> زیتونی
            </label>
          </RadioGroup>
          <div className="w-56 space-y-3">
            <label className="text-sm" htmlFor="intro-range">محدودهٔ انتخاب</label>
            <Slider id="intro-range" aria-label="محدودهٔ انتخاب" />
          </div>
        </ControlRow>
      </DemoCard>
      <div className="grid grid-cols-2 gap-4">
        <DemoCard label="۵ خانوادهٔ primitive">
          <p className="text-2xl font-semibold">Checkbox · RadioGroup · Switch · Toggle · Slider</p>
        </DemoCard>
        <DemoCard label="نکتهٔ ترکیب">
          <p className="text-sm leading-7 text-content-secondary">هر کنترل باید برچسب پایدار و وضعیت قابل‌فهم داشته باشد. گروه رادیویی چند گزینه را زیر یک نام مشترک نگه می‌دارد.</p>
        </DemoCard>
      </div>
    </PageFrame>
  );
}
