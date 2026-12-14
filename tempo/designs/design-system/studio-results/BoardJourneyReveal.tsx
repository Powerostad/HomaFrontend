import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample } from "./Chrome";
import { ResultRevealAssetPreview } from "./JourneyPreviews";

export function StudioResultsJourneyReveal({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Page title="ورود به نتیجه" description="نمایش قبل و بعد واقعی نتیجه با همان انیمیشن مرحلهٔ ورود Studio V9."
    className={className} style={style}
    note={<FixtureNote>دو عکس محلی فیکسچر UI هستند؛ callback و replay فقط state همین preview را تغییر می‌دهند.</FixtureNote>}>
    <Sample label="ResultReveal · local before/after fixture · replayable">
      <ResultRevealAssetPreview />
    </Sample>
  </Page>;
}
