import { StudioConversationDrawerAssetPreview } from "./AssetPreviews";
import { Page, ScopeNote } from "./Chrome";

export function BoardConversationDrawer() {
  return (
    <Page
      title="کشوی گفتگوی استودیو"
      description="StudioConversationDrawer همان ConversationPanel را روی نمای شناور موبایل قرار می‌دهد و focus و ارتفاع viewport را مدیریت می‌کند."
    >
      <ScopeNote title="حالت موبایل">
        کشو از ابتدا باز است تا ساختار قابل دیدن باشد. بستن و بازکردن فقط state نمایشی را عوض می‌کند؛ پیام یا وضعیت session ذخیره نمی‌شود.
      </ScopeNote>
      <div className="min-h-[800px] overflow-hidden rounded-xl border border-border-subtle bg-surface-page">
        <StudioConversationDrawerAssetPreview />
      </div>
    </Page>
  );
}
