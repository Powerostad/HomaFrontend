import {
  ChatBubbleAssetPreview,
  ChatThreadAssetPreview,
  FindingsListAssetPreview,
  FindingsMessageAssetPreview,
  MessageInputAssetPreview,
  RenderingIndicatorAssetPreview,
  SystemEventAssetPreview,
  TypingDotsAssetPreview,
} from "./AssetPreviews";
import { Page, Sample, Section, ScopeNote } from "./Chrome";

export function BoardChatPrimitives() {
  return (
    <Page
      title="قطعات چت قبلی"
      description="ChatThread و قطعات message در chat.tsx هنوز از صفحات legacy workspace استفاده می‌کنند. ConversationPanel در مسیر جاری صفحهٔ RoomRedesign استفاده می‌شود."
    >
      <ScopeNote title="محدودهٔ بازاستفاده">
        این قطعات برای نگهداری پیاده‌سازی قبلی ثبت شده‌اند. برای composer و drawer جدید از ConversationPanel و StudioConversationDrawer استفاده کن؛ assetهای HeaderBadge، HomaAvatar، Chip و ChipRow در بُرد هویت ثبت شده‌اند و اینجا تکرار نمی‌شوند.
      </ScopeNote>
      <Section title="پیام‌ها و رویدادهای گفتگو">
        <div className="grid grid-cols-2 gap-6">
          <Sample label="ChatBubble · user and assistant">
            <ChatBubbleAssetPreview />
          </Sample>
          <Sample label="SystemEvent · operational status">
            <SystemEventAssetPreview />
          </Sample>
        </div>
      </Section>
      <Section title="گفتگوی تجمیع‌شده" note="ChatThread uses the existing local DESKTOP_MESSAGES, ANALYSIS_CHIP_GROUPS and ANALYSIS_PINS fixtures.">
        <ChatThreadAssetPreview />
      </Section>
      <Section title="تحلیل inline">
        <div className="grid grid-cols-2 gap-6">
          <Sample label="FindingsList">
            <FindingsListAssetPreview />
          </Sample>
          <Sample label="FindingsMessage">
            <FindingsMessageAssetPreview />
          </Sample>
        </div>
      </Section>
      <Section title="پاسخ‌گویی و ساخت تصویر">
        <div className="grid grid-cols-3 gap-6">
          <Sample label="MessageInput · inert send"><MessageInputAssetPreview /></Sample>
          <Sample label="TypingDots"><TypingDotsAssetPreview /></Sample>
          <Sample label="RenderingIndicator"><RenderingIndicatorAssetPreview /></Sample>
        </div>
      </Section>
    </Page>
  );
}
