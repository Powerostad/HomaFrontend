import { MessageText } from "../../../../src/pages/RoomRedesign/components/ConversationPanel";
import { DESKTOP_MESSAGES } from "../../../../src/pages/RoomRedesign/data/uiCopy";
import "../../../../src/pages/RoomRedesign/studio-conversation.css";
import { ConversationPanelAssetPreview } from "./AssetPreviews";
import { Page, ScopeNote, Section } from "./Chrome";

export function BoardConversation() {
  return (
    <Page
      title="گفتگو و نوشتن پیام"
      description="ConversationPanel پیام‌ها، سؤال‌های مرحله‌ای و composer را در پنل گفتگوی استودیو جمع می‌کند. fixtureها از uiCopy.ts هستند؛ تغییر chip فقط state محلی است و ارسال پیام کاری نمی‌کند."
    >
      <ScopeNote title="گفتگوی نمونه، بدون مدل">
        متن‌های ثابت از DESKTOP_MESSAGES و سؤال‌ها از ANALYSIS_CHIP_GROUPS در src/pages/RoomRedesign/data/uiCopy.ts خوانده می‌شوند. composer قابل ویرایش است؛ onSend به هیچ سرویس وصل نیست.
      </ScopeNote>
      <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface-default">
        <ConversationPanelAssetPreview />
      </div>
      <Section title="متن پیام">
        <MessageText text={DESKTOP_MESSAGES[0].text ?? ""} />
      </Section>
    </Page>
  );
}
