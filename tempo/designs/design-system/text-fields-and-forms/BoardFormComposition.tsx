import { Page, Sample } from "./Chrome";
import { FormAssetPreview } from "./AssetRenderExamples";

export default function BoardFormComposition() {
  return (
    <Page
      title="ترکیب فرم"
      description="Form ظرف React Hook Form است؛ فیلدهای قابل کنترل از FormField و اجزای برچسب، کنترل و پیام استفاده می‌کنند."
    >
      <Sample label="Form · shop name">
        <FormAssetPreview />
      </Sample>
    </Page>
  );
}
