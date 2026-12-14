import { ProgressScreenProcessingPreview, ProgressScreenUploadPreview } from "./FeedbackAssetPreviews";
import { Page, Sample, Surface } from "./Chrome";

export default function BoardProgressScreen() {
  return (
    <Page
      title="پیشرفت ساخت تصویر"
      description="ProgressScreen ترکیب چندمرحله‌ای واقعی در جریان Try-On است: وضعیت مراحل، پیشرفت اندازه‌گیری‌شدهٔ بارگذاری، پیام‌های زنده و راهنمای کوتاه. این صفحه دادهٔ نمونهٔ همان مراحل ثبت‌شده در TryOnProgressPage را می‌گیرد."
    >
      <div className="grid gap-5">
        <Surface title="مرحلهٔ بارگذاری">
          <Sample label="Try-On · 45% upload progress">
            <div className="w-full overflow-hidden rounded-md border border-border-subtle">
              <ProgressScreenUploadPreview />
            </div>
          </Sample>
        </Surface>
        <Surface title="مرحلهٔ پردازش زنده">
          <Sample label="Try-On · liveStatus">
            <div className="w-full overflow-hidden rounded-md border border-border-subtle">
              <ProgressScreenProcessingPreview />
            </div>
          </Sample>
        </Surface>
      </div>
    </Page>
  );
}
