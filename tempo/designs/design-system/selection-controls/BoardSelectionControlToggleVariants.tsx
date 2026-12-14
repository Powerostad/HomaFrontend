import { Toggle } from "../../../../src/components/ui/toggle";
import { ControlRow, DemoCard, PageFrame, PageTitle } from "./Chrome";

export default function BoardSelectionControlToggleVariants() {
  return (
    <PageFrame>
      <PageTitle
        title="Toggle · گونه‌ها و اندازه‌ها"
        description="Toggle دکمه‌ای با وضعیت روشن یا خاموش است. پیاده‌سازی آن دو گونه و سه اندازه دارد؛ نمونه‌ها از هر مقدار ثبت‌شده در cva استفاده می‌کنند."
      />
      <DemoCard label="گونه‌ها · default و outline">
        <ControlRow>
          <Toggle aria-label="ذخیره" defaultPressed>ذخیره</Toggle>
          <Toggle variant="outline" aria-label="گزینهٔ برجسته" defaultPressed>گزینهٔ برجسته</Toggle>
          <Toggle variant="outline" aria-label="غیرفعال" disabled>غیرفعال</Toggle>
        </ControlRow>
      </DemoCard>
      <DemoCard label="اندازه‌ها · sm و default و lg">
        <ControlRow>
          <Toggle size="sm" aria-label="کوچک" defaultPressed>کوچک</Toggle>
          <Toggle size="default" aria-label="پیش‌فرض" defaultPressed>پیش‌فرض</Toggle>
          <Toggle size="lg" aria-label="بزرگ" defaultPressed>بزرگ</Toggle>
        </ControlRow>
      </DemoCard>
    </PageFrame>
  );
}
