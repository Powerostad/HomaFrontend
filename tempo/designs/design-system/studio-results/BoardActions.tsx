import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample, Surface } from "./Chrome";
import { ActionRecommendationAssetPreview, ImpactProgressAssetPreview, SpatialDiagnosisAssetPreview } from "./ResultPreviews";

export function StudioResultsActions({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page title="تحلیل و اقدام" description="کارت‌های تشخیص و اقدام از همان ساختار نتیجه استفاده می‌کنند؛ دادهٔ تشخیصی در نمونه، شاهد مدل زنده نیست."
      className={className} style={style}
      note={<FixtureNote>متن اقدام از fixture محلی LocalStudioPreview برداشته شده است. این نما هیچ خدمت یا خریدی را فعال نمی‌کند.</FixtureNote>}>
      <div className="grid gap-6 xl:grid-cols-2">
        <Surface title="پیشرفت انتخاب">
          <Sample label="ImpactProgressCard · current local selection">
            <ImpactProgressAssetPreview />
          </Sample>
        </Surface>
        <Surface title="تشخیص فضایی">
          <Sample label="SpatialDiagnosis · fixture-backed summary">
            <SpatialDiagnosisAssetPreview />
          </Sample>
        </Surface>
      </div>
      <Surface title="اقدام غیرمحصولی">
        <Sample label="ActionRecommendationCard · furniture placement guidance">
          <ActionRecommendationAssetPreview />
        </Sample>
      </Surface>
    </Page>
  );
}
