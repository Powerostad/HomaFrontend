import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample, Surface } from "./Chrome";
import { StudioProductCollectionAssetPreview } from "./ProductPreviews";
import { StudioResultCompositePreview } from "./ResultPreviews";

export function StudioResultsDebt({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page title="Design System Debt" description="این فریم مستند می‌کند کدام Studio exports فعال‌اند و کدام‌یک باید بیرون از کتابخانهٔ reusable بمانند تا caller و side effect آن‌ها روشن شود."
      className={className} style={style}
      note={<FixtureNote>سایر فریم‌ها هدف V9 را نشان می‌دهند. این فریم محدودهٔ نگهداری و تصمیم‌های لازم برای legacy را با شواهد کد ثبت می‌کند؛ محصول در این مرحله تغییر نمی‌کند.</FixtureNote>}>
      <Surface title="دو مسیر محصول، مسئولیت‌های متفاوت">
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="grid gap-3 rounded-lg border border-border-subtle p-4">
            <p className="text-sm font-semibold">بررسی plan در مسیر Discovery</p>
            <Sample label="ExecutionPanel → StudioProductCollection">
              <StudioProductCollectionAssetPreview />
            </Sample>
            <p className="text-xs leading-6 text-content-secondary"><code>RoomRedesignPage.tsx:95</code> این detail را به <code>ExecutionPanel</code> می‌دهد؛ این مرحلهٔ مرور plan است.</p>
          </div>
          <div className="grid gap-3 rounded-lg border border-border-subtle p-4">
            <p className="text-sm font-semibold">نتیجهٔ نهایی V9</p>
            <Sample label="ConversationResult → StudioResultView">
              <StudioResultCompositePreview className="w-full min-w-[980px] overflow-hidden rounded-xl border border-border-subtle bg-white" />
            </Sample>
            <p className="text-xs leading-6 text-content-secondary"><code>RoomRedesignPage.tsx:34-44</code> و <code>StudioResultView.tsx:40</code> نقطهٔ ورود نتیجهٔ فعال را مشخص می‌کنند.</p>
          </div>
        </div>
      </Surface>
      <Surface title="اقدام پیشنهادی · حفظ مرز فعال و legacy">
        <ul className="grid gap-3 text-sm leading-7 text-content-secondary">
          <li><strong className="text-content-primary">Evidence · </strong><code>components/desktop.tsx:548</code> هنوز <code>DesktopWorkspace</code> صادر می‌کند، اما route فعلی آن را وارد نمی‌کند؛ importهای آن در <code>RoomRedesignPage.tsx:11-21</code> به مسیر ConversationResult اشاره دارند.</li>
          <li><strong className="text-content-primary">Fix · </strong>تا زمانی که caller فعال برای گراف قدیمی پیدا نشده، آن را assetهای قابل درج معرفی نکن؛ اگر مسیر قدیمی برگردد، یک migration مشخص بساز و خانواده را با fixture همان caller دوباره مستند کن.</li>
          <li><strong className="text-content-primary">Evidence · </strong><code>components/StudioImageExport.tsx:20-25</code> در زمان mount API را می‌خواند و در حالت busy poll می‌کند؛ route فقط در محیط توسعه آن را mount می‌کند.</li>
          <li><strong className="text-content-primary">Fix · </strong>اکشن export در دکمهٔ Design System نمایش داده نمی‌شود؛ مستندات اینجا محدودیت محیط آن را نگه می‌دارند تا preview مستقل هیچ نشست یا endpoint را مصرف نکند.</li>
        </ul>
      </Surface>
    </Page>
  );
}
