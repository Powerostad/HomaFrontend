import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample } from "./Chrome";
import { CollectionSummaryAssetPreview } from "./JourneyPreviews";

export function StudioResultsCollectionSummary({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Page title="ناوبری و خلاصهٔ انتخاب" description="جمع‌بندی مراحل نتیجه، تعداد انتخاب‌ها و دسترسی به سبد از کامپوننت production."
    className={className} style={style}
    note={<FixtureNote>کلیک روی مرحله‌ها فقط activePhase محلی را تغییر می‌دهد؛ قیمت و تعداد، فیکسچر UI هستند.</FixtureNote>}>
    <Sample label="CollectionSummary · local selection state · no portal">
      <CollectionSummaryAssetPreview />
    </Sample>
  </Page>;
}
