import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample, Surface } from "./Chrome";
import { RecommendationCardAssetPreview, TierSectionAssetPreview } from "./ResultPreviews";
import { StudioProductCardAssetPreview, StudioProductCollectionAssetPreview } from "./ProductPreviews";

export function StudioResultsRecommendations({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page title="پیشنهادها و جایگزین‌ها" description="ردیف نتیجهٔ V9 و مجموعهٔ محصول از دادهٔ محلی نمونه استفاده می‌کنند؛ تغییر انتخاب فقط در همان فیکسچر انجام می‌شود."
      className={className} style={style}
      note={<FixtureNote>نام، تصویر، قیمت و شناسهٔ محصول از فیکسچر V2 هستند؛ این موارد واقعیت کاتالوگ یا پیشنهاد قابل‌خرید نیستند.</FixtureNote>}>
      <div className="grid gap-6 xl:grid-cols-2">
        <Surface title="پیشنهاد V9 و جایگزین‌های همان مورد">
          <Sample label="RecommendationCard · main product + local alternative disclosure">
            <RecommendationCardAssetPreview />
          </Sample>
        </Surface>
        <Surface title="مجموعهٔ محصول در execution plan">
          <Sample label="StudioProductCollection · product, rationale and alternatives">
            <StudioProductCollectionAssetPreview />
          </Sample>
          <Sample label="StudioProductCard · catalogue presentation">
            <StudioProductCardAssetPreview />
          </Sample>
        </Surface>
      </div>
      <Surface title="ردیف بر اساس tier">
        <Sample label="TierSection · real V2 result adapter data">
          <TierSectionAssetPreview />
        </Sample>
      </Surface>
    </Page>
  );
}
