import { EmptyGalleryAssetPreview } from "../feedback/FeedbackAssetPreviews";
import {
  ResultCardPinnedAssetPreview,
  ResultCardUnpinnedAssetPreview,
} from "./AccountAssetPreviews";
import { Page, Sample, Section } from "./Chrome";

export function AccountGallery() {
  return (
    <Page
      title="گالری حساب"
      description="ResultCard با fixture محلی برای وضعیت پین‌شده و بدون پین. EmptyGallery از همان asset تأییدشدهٔ خانوادهٔ Feedback استفاده می‌کند."
    >
      <Section title="کارت نتیجه">
        <div className="flex flex-wrap items-start gap-8">
          <Sample label="ResultCard · isPinned=true">
            <ResultCardPinnedAssetPreview />
          </Sample>
          <Sample label="ResultCard · isPinned=false">
            <ResultCardUnpinnedAssetPreview />
          </Sample>
        </div>
      </Section>

      <Section title="حالت خالی حساب">
        <div className="max-w-3xl rounded-md border border-border-subtle bg-surface-page p-6">
          <EmptyGalleryAssetPreview />
        </div>
        <p dir="ltr" className="text-xs leading-6 text-content-secondary">
          src/components/account/EmptyGallery.tsx · existing Design System asset owned by Feedback
        </p>
      </Section>
    </Page>
  );
}
