import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample, Surface } from "./Chrome";
import { ProductDetailSheetAssetPreview, ProductRefinementAssetPreview, StudioProductSheetAssetPreview } from "./ProductPreviews";

export function StudioResultsProductDetail({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page title="جزئیات محصول" description="جزئیات V9 از همان محصول اصلی و نامزد جایگزین استفاده می‌کند. بازکردن این نما از قبل fixture است و سرویس فروشگاه فراخوانی نمی‌شود."
      className={className} style={style}
      note={<FixtureNote>StudioProductSheet در حالت preview است؛ سبد، تبدیل محصول اصلی و پیش‌نمایش تصویر به callback بی‌اثر متصل‌اند.</FixtureNote>}>
      <div className="grid gap-6 xl:grid-cols-2">
        <Surface title="برگهٔ جزئیات نتیجه">
          <Sample label="StudioProductSheet · preview=true · local V2 item">
            <StudioProductSheetAssetPreview />
          </Sample>
        </Surface>
        <Surface title="درخواست اصلاح همان محصول">
          <Sample label="ProductRefinement · request callback is local only">
            <ProductRefinementAssetPreview />
          </Sample>
          <FixtureNote>فرم تا انتخاب کاربر بسته می‌ماند؛ submit نمونه هیچ پیامی به API نمی‌فرستد.</FixtureNote>
        </Surface>
      </div>
      <Surface title="جزئیات محصول در صفحات مشترک و گالری">
        <Sample label="ProductDetailSheet · shared/gallery compatibility component">
          <ProductDetailSheetAssetPreview />
        </Sample>
        <FixtureNote>این برگه در Shared و Gallery فعال است؛ نتیجهٔ V9 از StudioProductSheet استفاده می‌کند. callbackهای preview بی‌اثرند.</FixtureNote>
      </Surface>
    </Page>
  );
}
