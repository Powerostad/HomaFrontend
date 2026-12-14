import { HomaLoaderAssetPreview } from "./FeedbackAssetPreviews";
import { Page, Sample, Surface } from "./Chrome";

export default function BoardHomaLoader() {
  return (
    <Page
      title="HomaLoader"
      description="صفحهٔ انتظار تمام‌صفحهٔ هما برای وقتی است که محتوای اصلی هنوز آماده نیست. لوگوی برنامه با حرکت آرام نمایش داده می‌شود و متن در ناحیهٔ زندهٔ دسترس‌پذیر قرار می‌گیرد."
    >
      <Surface title="پوشش تمام‌صفحه">
        <Sample label="HomaLoader · message prop">
          <div className="relative h-[500px] w-full overflow-hidden rounded-md border border-border-subtle bg-surface-page">
            <HomaLoaderAssetPreview />
          </div>
        </Sample>
      </Surface>
      <p className="text-sm leading-7 text-content-secondary">در برنامه این پوسته در App و ProtectedRoute استفاده می‌شود؛ پیام اختیاری فقط متن اعلان بارگذاری را جایگزین می‌کند.</p>
    </Page>
  );
}
