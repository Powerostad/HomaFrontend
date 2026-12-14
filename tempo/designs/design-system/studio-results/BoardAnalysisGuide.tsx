import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample } from "./Chrome";
import { AnalysisGuideAssetPreview } from "./JourneyPreviews";

export function StudioResultsAnalysisGuide({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Page title="راهنمای تحلیل نتیجه" description="مرور مرحله‌ای یافته‌های طرح و پیوند دادن یک تصمیم به محصول مرتبط."
    className={className} style={style}
    note={<FixtureNote>یافته‌ها از یک JourneyFinding محلی و تصاویر عمومی نمونه‌اند؛ دکمه‌های خروج و محصول هیچ مسیر تولیدی را اجرا نمی‌کنند.</FixtureNote>}>
    <Sample label="AnalysisGuide · local JourneyFinding fixture · one dialog portal">
      <AnalysisGuideAssetPreview />
    </Sample>
  </Page>;
}
