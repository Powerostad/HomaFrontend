import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample, Surface } from "./Chrome";
import { StudioProductCollectionAssetPreview } from "./ProductPreviews";
import { StudioResultCompositePreview } from "./ResultPreviews";

export function StudioResultsLegacyRoomRedesign({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page title="دامنهٔ Workspace و exports باقی‌مانده" description="مسیرهای فعلی نتیجه جدا از گروه workspace قدیمی RoomRedesign هستند. این بخش محدودهٔ فعال و exports نگه‌داشته‌شده را مستند می‌کند."
      className={className} style={style}
      note={<FixtureNote>نمونه‌ها production componentهای واقعی‌اند؛ خروجی Workspace قدیمی را به‌عنوان صفحهٔ فعال یا هدف V9 معرفی نمی‌کنند.</FixtureNote>}>
      <div className="grid gap-6 xl:grid-cols-2">
        <Surface title="نتیجهٔ فعلی">
          <p className="text-sm leading-6 text-content-secondary">RoomRedesignPage → ConversationResult → StudioResultView</p>
          <Sample label="StudioResultView · LocalStudioPreview V2 fixture">
            <StudioResultCompositePreview className="w-full min-w-[980px] overflow-hidden rounded-xl border border-border-subtle bg-white" />
          </Sample>
        </Surface>
        <Surface title="Execution plan در Discovery">
          <p className="text-sm leading-6 text-content-secondary">ExecutionPanel → StudioProductCollection → StudioProductCard</p>
          <Sample label="StudioProductCollection · actual scoped export">
            <StudioProductCollectionAssetPreview />
          </Sample>
        </Surface>
      </div>
      <Surface title="Exports نگه‌داشته‌شده بدون caller فعال">
        <ul className="grid gap-3 text-sm leading-6 text-content-secondary">
          <li><code>components/desktop.tsx:548</code> · <code>DesktopWorkspace</code> به‌همراه زیرساخت <code>shell.tsx</code>، <code>categories.tsx</code>، <code>panels.tsx</code> و <code>products.tsx</code>. importهای route فعلی در <code>RoomRedesignPage.tsx:11-21</code> این گراف را وارد نمی‌کنند.</li>
          <li><code>components/workspace.tsx:34-210</code> · <code>CanvasCaption</code>، <code>ImageToolbar</code>، <code>ZoomModal</code>، <code>CompareModal</code> و <code>QuickEditChips</code> فقط برای DesktopWorkspace باقی مانده‌اند؛ helper <code>useImageActions</code> از همین فایل در <code>hooks/useConversationStudioResult.ts:8</code> مصرف می‌شود.</li>
          <li><code>src/pages/Studio/components/ProductDetailSheet.tsx:76</code> · برگهٔ قدیمی در نتیجهٔ V9 استفاده نمی‌شود؛ root فعلی <code>StudioProductSheet</code> در <code>StudioResultView.tsx:10</code> است. ارجاع <code>ProductDetailSheet</code> در <code>viewState.ts:2</code> فقط type است.</li>
        </ul>
      </Surface>
      <Surface title="اکشن نامناسب برای asset preview">
        <p className="text-sm leading-7 text-content-secondary"><code>StudioImageExport</code> عمداً در gallery mount نمی‌شود: در <code>components/StudioImageExport.tsx:20</code> با mount درخواست <code>apiGet</code> می‌فرستد و از <code>:25</code> در حالت busy هر ۴ ثانیه poll می‌کند. route آن را فقط در حالت توسعهٔ <code>studio-local</code> نشان می‌دهد (<code>RoomRedesignPage.tsx:97</code> و <code>:177</code>).</p>
      </Surface>
    </Page>
  );
}
