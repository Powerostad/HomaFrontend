import { Page, Sample } from "./Chrome";
import { PartnershipFieldsAssetPreview } from "./AssetRenderExamples";

export default function BoardPartnershipFields() {
  return (
    <Page
      title="فرم همکاری"
      description="نمونهٔ واقعی فرم ثبت همکاری که در صفحهٔ همکاری و صفحات عمومی استفاده می‌شود."
    >
      <Sample label="PartnershipFields · production component">
        <PartnershipFieldsAssetPreview />
      </Sample>
    </Page>
  );
}
