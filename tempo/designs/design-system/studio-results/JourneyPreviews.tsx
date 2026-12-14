import { useState, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { AnalysisGuide, ResultReveal } from "../../../../src/pages/Studio/result/IntegratedResultJourney";
import { CollectionSummary } from "../../../../src/pages/Studio/result/CollectionSummary";
import type { JourneyFinding } from "../../../../src/pages/RoomRedesign/services/resultJourney";
import "../../../../src/pages/Studio/result/studio-result.css";
import "../../../../src/pages/Studio/result/integrated-journey.css";
import "../../../../src/pages/Studio/result/v9-polished.css";

const previewI18n = createPublicI18n();
const beforeImage = "/images/studio/preset-modern-living.webp";
const afterImage = "/images/studio/preset-warm-living.webp";
const findings: JourneyFinding[] = [
  {
    id: "local-fixture:rug-placement",
    title: "تعریف محدودهٔ نشیمن",
    kind: "move",
    before: "فرش از محدودهٔ اصلی نشیمن فاصله داشت.",
    recommendation: "فرش را زیر پایه‌های جلویی مبل قرار دهید.",
    reason: "این جای‌گذاری محدودهٔ نشیمن را یکپارچه‌تر می‌کند.",
    purchaseKey: "rug|left",
  },
  {
    id: "local-fixture:light",
    title: "نور کنار مبل",
    kind: "add",
    before: "گوشهٔ مطالعه نور متمرکز نداشت.",
    recommendation: "یک چراغ ایستاده کنار مبل قرار دهید.",
    reason: "نور موضعی خواندن را راحت‌تر می‌کند.",
  },
];

function Provider({ children }: { children: ReactNode }) {
  return <I18nextProvider i18n={previewI18n}><div lang="fa" dir="rtl">{children}</div></I18nextProvider>;
}

export function ResultRevealAssetPreview() {
  const [playing, setPlaying] = useState(false);
  return <Provider><div className="min-h-[700px] bg-surface-muted p-6">
    <p className="max-w-xl text-sm leading-7 text-content-secondary">انیمیشن تمام‌شدن طبیعی دارد؛ بعد از اتمام، آن را دوباره اجرا کنید.</p>
    <button type="button" disabled={playing} className="rounded-full border border-border-subtle bg-surface-default px-5 py-3 text-sm font-medium disabled:opacity-60" onClick={() => setPlaying(true)}>{playing ? "در حال نمایش…" : "پخش / بازپخش نمایش قبل و بعد"}</button>
    {playing && <ResultReveal before={beforeImage} after={afterImage} onComplete={() => setPlaying(false)} />}
  </div></Provider>;
}

export function AnalysisGuideAssetPreview() {
  const [open, setOpen] = useState(false);
  return <Provider><div className="min-h-[700px] bg-surface-muted p-6">
    {!open && <button type="button" className="rounded-full border border-border-subtle bg-surface-default px-5 py-3 text-sm font-medium" onClick={() => setOpen(true)}>بازکردن راهنمای تحلیل</button>}
    {open && <AnalysisGuide findings={findings} image={afterImage} onClose={() => setOpen(false)} onProduct={() => {}} />}
  </div></Provider>;
}

export function CollectionSummaryAssetPreview() {
  const [activePhase, setActivePhase] = useState<"analysis" | "recommendations" | "basket">("recommendations");
  return <Provider><div className="studio-result-page homa-v9 relative min-h-[420px] overflow-hidden rounded-xl border border-border-subtle bg-surface-muted">
    <div className="mx-auto grid min-h-[420px] max-w-3xl content-center gap-3 p-8 text-center">
      <p className="text-sm font-semibold text-content-primary">خلاصهٔ انتخاب‌های نتیجه</p>
      <p className="text-sm leading-7 text-content-secondary">فیکسچر رابط کاربری · کلیک روی مرحله‌ها فقط حالت محلی را عوض می‌کند.</p>
      <p className="text-xs text-content-secondary">مرحلهٔ فعلی: {activePhase}</p>
    </div>
    <CollectionSummary activePhase={activePhase} onNavigateToPhase={setActivePhase} selectedCount={2} totalRecommendations={4} totalCount={4} selectedPrice={135000000} isAtBasket />
  </div></Provider>;
}
