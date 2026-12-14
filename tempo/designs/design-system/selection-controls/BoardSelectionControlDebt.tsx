import { Checkbox } from "../../../../src/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../../../../src/components/ui/radio-group";
import { Slider } from "../../../../src/components/ui/slider";
import { Switch } from "../../../../src/components/ui/switch";
import { Toggle } from "../../../../src/components/ui/toggle";
import { ControlRow, DemoCard, PageFrame, PageTitle } from "./Chrome";

export default function BoardSelectionControlDebt() {
  return (
    <PageFrame>
      <PageTitle
        title="فرص بهبود سیستم طراحی"
        description="The other storyboards on this canvas depict the target end-state. This one lists the code changes that get there. Prod is deliberately NOT touched in this pass."
      />
      <div className="grid grid-cols-[280px_1fr] gap-8 border-t border-border-subtle py-8">
        <div className="space-y-3">
          <h2 className="font-semibold">پنج primitive بدون مصرف‌کنندهٔ محصول</h2>
          <ul className="space-y-2 text-xs leading-6 text-content-secondary">
            <li><code dir="ltr">src/components/ui/checkbox.tsx:37</code></li>
            <li><code dir="ltr">src/components/ui/radio-group.tsx:50</code></li>
            <li><code dir="ltr">src/components/ui/switch.tsx:36</code></li>
            <li><code dir="ltr">src/components/ui/toggle.tsx:52</code></li>
            <li><code dir="ltr">src/components/ui/slider.tsx:68</code></li>
          </ul>
          <p className="text-xs leading-6 text-content-secondary">جست‌وجوی مصرف در src یافت exportها و primitiveهای داخلی، بدون call site برای هیچ‌یک از پنج ریشه.</p>
          <p className="text-xs leading-6"><strong>پیشنهاد ·</strong> پیش از افزودن این کنترل‌ها به سطوح محصول، مصرف‌کنندهٔ موردنیاز هرکدام را مشخص کنید؛ Toggle همچنین دو گونه و سه اندازهٔ تعریف‌شده دارد.</p>
        </div>
        <div className="space-y-5">
          <div className="rounded-xl border-2 border-feedback-error p-1">
          <DemoCard label="اکنون · exportهای بدون مصرف‌کننده">
            <ControlRow>
              <Checkbox defaultChecked aria-label="checkbox" />
              <RadioGroup defaultValue="one" aria-label="radio group" className="flex grid-cols-none">
                <RadioGroupItem value="one" aria-label="گزینهٔ یک" />
                <RadioGroupItem value="two" aria-label="گزینهٔ دو" />
              </RadioGroup>
              <Switch defaultChecked aria-label="switch" />
              <Toggle defaultPressed aria-label="toggle">Toggle</Toggle>
              <div className="w-40"><Slider aria-label="slider" /></div>
            </ControlRow>
          </DemoCard>
          </div>
          <div className="rounded-xl border-2 border-feedback-success p-1">
          <DemoCard label="پیشنهاد · مصرف با برچسب و مفهوم روشن">
            <ControlRow>
              <label className="flex items-center gap-2 text-sm" htmlFor="debt-terms"><Checkbox id="debt-terms" /> پذیرش شرایط</label>
              <RadioGroup defaultValue="linen" aria-label="پارچه" className="flex grid-cols-none">
                <label className="flex items-center gap-2 text-sm" htmlFor="debt-linen"><RadioGroupItem id="debt-linen" value="linen" /> کتان</label>
                <label className="flex items-center gap-2 text-sm" htmlFor="debt-wool"><RadioGroupItem id="debt-wool" value="wool" /> پشم</label>
              </RadioGroup>
              <label className="flex items-center gap-2 text-sm" htmlFor="debt-notify"><Switch id="debt-notify" /> اعلان‌ها</label>
              <Toggle aria-label="ذخیره‌شده" defaultPressed>ذخیره‌شده</Toggle>
              <div className="w-40"><Slider aria-label="محدودهٔ انتخاب" /></div>
            </ControlRow>
          </DemoCard>
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
