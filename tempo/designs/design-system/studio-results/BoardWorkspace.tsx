import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample, Surface } from "./Chrome";
import { HeroImageAssetPreview, StudioImageAssetPreview } from "./WorkspacePreviews";

export function StudioResultsWorkspace({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page title="تصویر و جای‌گذاری" description="تصویر V9، کنترل مقایسه و نشانگر موقعیت، همگی از کامپوننت‌های واقعی نتیجه ساخته شده‌اند."
      className={className} style={style}
      note={<FixtureNote>عکس‌ها از فایل‌های محلی نمونه‌اند. نشانگر وسط تصویر نمونهٔ fixture آزمون است و جای محصول واقعی را نشان نمی‌دهد.</FixtureNote>}>
      <div className="grid gap-6 xl:grid-cols-2">
        <Surface title="نتیجهٔ قبل و بعد">
          <Sample label="HeroImageStage · embedded comparison + placement marker">
            <HeroImageAssetPreview className="max-w-full" />
          </Sample>
        </Surface>
        <Surface title="نسخهٔ ذخیره‌شده">
          <Sample label="StudioImage · local image, refresh callback disabled">
            <StudioImageAssetPreview className="max-w-full" />
          </Sample>
          <FixtureNote>بستهٔ خروجی تصویر در این برد اجرا نشده: <code>StudioImageExport</code> در mount به endpoint نشست درخواست می‌فرستد و هنگام busy هر ۴ ثانیه refresh می‌کند. مسیر فقط در <code>studio-local</code> به ابزار اضافه می‌شود.</FixtureNote>
        </Surface>
      </div>
    </Page>
  );
}
