import { Checkbox } from "../../../../src/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../../../../src/components/ui/radio-group";
import { Switch } from "../../../../src/components/ui/switch";
import { ControlRow, DemoCard, PageFrame, PageTitle } from "./Chrome";

export default function BoardSelectionControlToggles() {
  return (
    <PageFrame>
      <PageTitle
        title="وضعیت‌های انتخاب"
        description="نمونه‌ها همه از primitiveهای واقعی رابط کاربری می‌آیند. برچسب‌ها همیشه کنار کنترل می‌مانند و وضعیت انتخاب یا غیرفعال‌بودن از خود کنترل قابل مشاهده است."
      />
      <div className="grid grid-cols-2 gap-4">
        <DemoCard label="Checkbox · مستقل">
          <ControlRow>
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-check-empty">
              <Checkbox id="toggle-check-empty" aria-label="ذخیرهٔ انتخاب" />
              انتخاب‌نشده
            </label>
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-check-selected">
              <Checkbox id="toggle-check-selected" defaultChecked aria-label="ذخیرهٔ انتخاب" />
              انتخاب‌شده
            </label>
          </ControlRow>
          <label className="flex items-center gap-3 text-sm text-content-muted" htmlFor="toggle-check-disabled">
            <Checkbox id="toggle-check-disabled" disabled aria-label="انتخاب غیرفعال" />
            غیرفعال
          </label>
        </DemoCard>
        <DemoCard label="RadioGroup · یک انتخاب">
          <RadioGroup defaultValue="linen" aria-label="جنس پارچه" className="gap-4">
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-radio-linen">
              <RadioGroupItem id="toggle-radio-linen" value="linen" /> کتان
            </label>
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-radio-wool">
              <RadioGroupItem id="toggle-radio-wool" value="wool" /> پشم
            </label>
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-radio-disabled">
              <RadioGroupItem id="toggle-radio-disabled" value="silk" disabled /> ابریشم · ناموجود
            </label>
          </RadioGroup>
        </DemoCard>
        <DemoCard label="Switch · تنظیم روشن / خاموش">
          <ControlRow>
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-switch-off">
              <Switch id="toggle-switch-off" aria-label="نمایش عمومی" /> خاموش
            </label>
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-switch-on">
              <Switch id="toggle-switch-on" defaultChecked aria-label="ذخیرهٔ خودکار" /> روشن
            </label>
          </ControlRow>
          <label className="flex items-center gap-3 text-sm text-content-muted" htmlFor="toggle-switch-disabled">
            <Switch id="toggle-switch-disabled" disabled aria-label="اعلان‌ها غیرفعال" /> غیرفعال
          </label>
        </DemoCard>
        <DemoCard label="RadioGroup · مجموعهٔ غیرفعال">
          <RadioGroup defaultValue="small" disabled aria-label="اندازهٔ نمونهٔ غیرفعال" className="gap-4">
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-radio-disabled-small">
              <RadioGroupItem id="toggle-radio-disabled-small" value="small" /> کوچک
            </label>
            <label className="flex items-center gap-3 text-sm" htmlFor="toggle-radio-disabled-large">
              <RadioGroupItem id="toggle-radio-disabled-large" value="large" /> بزرگ
            </label>
          </RadioGroup>
        </DemoCard>
      </div>
    </PageFrame>
  );
}
