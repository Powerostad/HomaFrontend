import { Slider } from "../../../../src/components/ui/slider";
import { DemoCard, PageFrame, PageTitle } from "./Chrome";

export default function BoardSelectionControlSlider() {
  return (
    <PageFrame>
      <PageTitle
        title="Slider"
        description="اسلایدر مشترک یک مقدار عددی را در بازه می‌گیرد؛ آرایهٔ دو عددی می‌تواند یک بازه را نشان دهد. کمینه و بیشینهٔ پیش‌فرض ۰ و ۱۰۰ هستند."
      />
      <div className="grid max-w-3xl gap-5">
        <DemoCard label="مقدار پیش‌فرض · ۰ از ۱۰۰">
          <div className="space-y-4">
            <label htmlFor="slider-default" className="text-sm">محدودهٔ انتخاب</label>
            <Slider id="slider-default" aria-label="محدودهٔ انتخاب" />
          </div>
        </DemoCard>
        <DemoCard label="غیرفعال">
          <div className="space-y-4">
            <label htmlFor="slider-disabled" className="text-sm">محدودهٔ انتخاب · غیرفعال</label>
            <Slider id="slider-disabled" disabled aria-label="محدودهٔ انتخاب غیرفعال" />
          </div>
        </DemoCard>
        <p className="text-xs leading-6 text-content-secondary">مقدارهای min و max در کامپوننت به‌ترتیب ۰ و ۱۰۰ هستند. برای بازه، value یا defaultValue آرایه‌ای از دو عدد می‌گیرد.</p>
      </div>
    </PageFrame>
  );
}
