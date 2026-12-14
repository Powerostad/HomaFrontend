import { Checkbox } from "../../../../src/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../../../../src/components/ui/radio-group";
import { Slider } from "../../../../src/components/ui/slider";
import { Switch } from "../../../../src/components/ui/switch";
import { Toggle } from "../../../../src/components/ui/toggle";
import { Gallery, Sample } from "./Chrome";

export function SelectionControls() {
  return (
    <Gallery title="کنترل‌های انتخاب" description="انتخاب مستقل، یکی از چند گزینه، روشن و خاموش کردن و تعیین مقدار در یک بازه.">
      <div className="grid grid-cols-2 gap-6 text-sm">
        <Sample label="Checkbox">
          <label className="flex items-center gap-2"><Checkbox defaultChecked /> ذخیرهٔ ترجیحات</label>
        </Sample>
        <Sample label="RadioGroup">
          <RadioGroup dir="rtl" defaultValue="living" aria-label="نوع فضا">
            <label className="flex items-center gap-2"><RadioGroupItem value="living" /> نشیمن</label>
            <label className="flex items-center gap-2"><RadioGroupItem value="bedroom" /> اتاق خواب</label>
          </RadioGroup>
        </Sample>
        <Sample label="Switch">
          <label className="flex items-center gap-2"><Switch dir="ltr" defaultChecked /> اعلان‌ها</label>
        </Sample>
        <Sample label="Slider">
          <Slider dir="rtl" defaultValue={[50]} aria-label="میزان روشنایی" />
        </Sample>
        <Sample label="Toggle">
          <Toggle variant="outline" aria-label="نمایش جزئیات">جزئیات</Toggle>
        </Sample>
      </div>
    </Gallery>
  );
}
