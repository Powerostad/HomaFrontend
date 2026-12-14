import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample } from "./Chrome";
import { StudioResultCompositePreview } from "./ResultPreviews";

export function StudioResultsIntro({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page
      title="نتایج استودیو"
      description="صفحهٔ نتیجه از کامپوننت واقعی StudioResultView و فیکسچر محلی V2 ساخته شده است. تصویر، محصول و قیمت در فیکسچر فقط برای پیش‌نمایش رابط‌اند."
      className={className}
      style={style}
      note={<FixtureNote>فیکسچر رابط کاربری است؛ نتیجهٔ مدل، موجودی کالا، قیمت نهایی یا امکان سفارش را نشان نمی‌دهد.</FixtureNote>}
    >
      <Sample label="StudioResultView · result shell · V9 styles">
        <StudioResultCompositePreview className="w-full min-w-[980px] overflow-hidden rounded-xl border border-border-subtle bg-white" />
      </Sample>
    </Page>
  );
}
