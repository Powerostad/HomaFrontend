import { CommandDialogAssetPreview } from "./AssetRenderExamples";
import { Page, Sample } from "./Chrome";

export default function BoardCommandDialog() {
  return (
    <Page
      title="Command dialog"
      description="CommandDialog حالت گفتگویی همان فهرست را فراهم می‌کند. این نمونه از عنوان و توضیح پیش‌فرض کامپوننت استفاده می‌کند و گزینه‌ای نمی‌سازد."
    >
      <Sample label="CommandDialog · open, empty">
        <div className="relative h-[520px] rounded-lg border border-dashed border-border-subtle">
          <CommandDialogAssetPreview />
        </div>
      </Sample>
    </Page>
  );
}
