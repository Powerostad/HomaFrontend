import type { CSSProperties, ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { HeroImageStage, type HeroMarker } from "../../../../src/pages/Studio/result/HeroImagePanel";
import { StudioImage } from "../../../../src/pages/RoomRedesign/components/StudioImage";
import "../../../../src/pages/Studio/result/studio-result.css";
import "../../../../src/pages/Studio/result/studio-product-layout.css";
import "../../../../src/pages/Studio/result/v9-polished.css";
import "../../../../src/pages/RoomRedesign/journey.css";

const previewI18n = createPublicI18n();
const markers: HeroMarker[] = [{ itemId: 1, number: 1, label: "فرش پیشنهادی", marker: { x: 0.5, y: 0.5 } }];

function Provider({ children }: { children: ReactNode }) {
  return <I18nextProvider i18n={previewI18n}><div lang="fa" dir="rtl">{children}</div></I18nextProvider>;
}

export function HeroImageAssetPreview({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Provider><div className={`relative h-[500px] w-[760px] overflow-hidden rounded-xl border border-border-subtle bg-black ${className}`} style={style}>
    <HeroImageStage resultImage="/images/studio/preset-warm-living.webp" originalImage="/images/studio/preset-modern-living.webp"
      showOriginal={false} markers={markers} onToggleOriginal={() => {}} onMarkerClick={() => {}} showActions={false} showSave={false} embedded />
  </div></Provider>;
}

export function StudioImageAssetPreview({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Provider><div className={`w-[760px] overflow-hidden rounded-xl border border-border-subtle ${className}`} style={style}>
    <StudioImage image="/images/studio/preset-warm-living.webp" versionKey="local-ui-preview" alt="نمونهٔ فضای بازطراحی‌شده" onRefresh={() => {}} />
  </div></Provider>;
}
