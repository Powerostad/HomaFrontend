import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { HomaIntakeFlow } from "../../../../src/pages/RoomRedesign/intake/HomaIntakeFlow";
import { PhotoPicker } from "../../../../src/pages/RoomRedesign/intake/PhotoPicker";
import { PhotoIntakeScreen } from "../../../../src/pages/RoomRedesign/intake/PhotoIntakeScreen";
import { PhotoReviewContextScreen } from "../../../../src/pages/RoomRedesign/intake/PhotoReviewContextScreen";
import { GoalChips } from "../../../../src/pages/RoomRedesign/intake/GoalChips";
import { RoomTypeSelector } from "../../../../src/pages/RoomRedesign/intake/RoomTypeSelector";
import { OptionalUserNoteInput } from "../../../../src/pages/RoomRedesign/intake/OptionalUserNoteInput";
import { IntakeGuide } from "../../../../src/pages/RoomRedesign/intake/IntakeGuide";
import { PhotoTipsBottomSheet } from "../../../../src/pages/RoomRedesign/intake/PhotoTipsBottomSheet";
import { BadPhotoWarning } from "../../../../src/pages/RoomRedesign/intake/BadPhotoWarning";
import { AnalysisLoadingScreen } from "../../../../src/pages/RoomRedesign/intake/AnalysisLoadingScreen";
import { useIntakeFlow } from "../../../../src/pages/RoomRedesign/intake/useIntakeFlow";
import type { Goal, HomaIntakePayload, IntakeImage, RoomType } from "../../../../src/pages/RoomRedesign/intake/intakeTypes";
import { ConversationPanel } from "../../../../src/pages/RoomRedesign/components/ConversationPanel";
import { StudioConversationDrawer } from "../../../../src/pages/RoomRedesign/components/StudioConversationDrawer";
import {
  ChatBubble,
  ChatThread,
  FindingsList,
  FindingsMessage,
  MessageInput,
  RenderingIndicator,
  SystemEvent,
  TypingDots,
} from "../../../../src/pages/RoomRedesign/components/chat";
import { StudioDiscovery } from "../../../../src/pages/RoomRedesign/components/StudioDiscovery";
import { DiscoveryLoading } from "../../../../src/pages/RoomRedesign/components/DiscoveryLoading";
import { DiscoveryProgress } from "../../../../src/pages/RoomRedesign/components/DiscoveryProgress";
import { InitialAnalysisLoading } from "../../../../src/pages/RoomRedesign/components/InitialAnalysisLoading";
import { HomaLoadingExperience } from "../../../../src/components/studio/loading/HomaLoadingExperience";
import { ContextLock } from "../../../../src/components/studio/ContextLock";
import { ANALYSIS_CHIP_GROUPS, ANALYSIS_PINS, DESKTOP_MESSAGES } from "../../../../src/pages/RoomRedesign/data/uiCopy";
import type { ChatMessage, ChipGroup } from "../../../../src/pages/RoomRedesign/types";
import type { RoomFinding } from "../../../../src/pages/RoomRedesign/services/transformers";
import type { HomaLoadingProps } from "../../../../src/components/studio/loading/HomaLoadingExperience";

const previewI18n = createPublicI18n();
const fixturePhoto: IntakeImage = {
  dataUrl: "/images/studio/example-good.webp",
  width: 1200,
  height: 900,
  source: "gallery",
};

export function LegacyHomaIntakeFlowAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <HomaIntakeFlow onStartAnalysis={() => undefined} />
    </I18nextProvider>
  );
}

export function PhotoPickerAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <PhotoPicker onPick={() => undefined}>
        {(open) => <button type="button" className="min-h-11 border border-border-subtle px-4 py-2" onClick={open}>انتخاب عکس محلی</button>}
      </PhotoPicker>
    </I18nextProvider>
  );
}

export function PhotoIntakeScreenAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <PhotoIntakeScreen onPick={() => undefined} preparing={false} error={null} onOpenTips={() => undefined} />
    </I18nextProvider>
  );
}

export function PhotoReviewContextAssetPreview() {
  const [roomType, setRoomType] = useState<RoomType | undefined>("accommodation_test");
  const [goals, setGoals] = useState<Set<Goal>>(() => new Set(["low_budget", "warmer"]));
  const [note, setNote] = useState("نور شب برایم مهم است؛ مبل فعلی بماند.");
  const [preferences, setPreferences] = useState<NonNullable<HomaIntakePayload["prefsUpdate"]>>({
    preserved_items: ["مبل فعلی"],
  });
  const toggleGoal = (goal: Goal) => setGoals((current) => {
    const next = new Set(current);
    if (next.has(goal)) next.delete(goal);
    else next.add(goal);
    return next;
  });

  return (
    <I18nextProvider i18n={previewI18n}>
      <div className="mx-auto max-w-[520px] bg-surface-page">
        <PhotoReviewContextScreen
          image={fixturePhoto}
          preparing={false}
          onPick={() => undefined}
          onBack={() => undefined}
          roomType={roomType}
          onSelectRoomType={(value) => setRoomType((current) => current === value ? undefined : value)}
          goals={goals}
          onToggleGoal={toggleGoal}
          note={note}
          onNoteChange={setNote}
          onSubmit={() => undefined}
          preferences={preferences}
          onPreferencesChange={setPreferences}
        />
      </div>
    </I18nextProvider>
  );
}

export function GoalChipsAssetPreview() {
  const [selected, setSelected] = useState(() => new Set<Goal>(["low_budget", "warmer"]));
  const toggle = (goal: Goal) => setSelected((current) => {
    const next = new Set(current);
    if (next.has(goal)) next.delete(goal);
    else next.add(goal);
    return next;
  });
  return <I18nextProvider i18n={previewI18n}><GoalChips selected={selected} onToggle={toggle} /></I18nextProvider>;
}

export function RoomTypeSelectorAssetPreview() {
  const [value, setValue] = useState<RoomType | undefined>("accommodation_test");
  return <I18nextProvider i18n={previewI18n}><RoomTypeSelector value={value} onSelect={(next) => setValue((current) => current === next ? undefined : next)} /></I18nextProvider>;
}

export function OptionalUserNoteAssetPreview() {
  const [value, setValue] = useState("نور شب برایم مهم است؛ مبل فعلی بماند.");
  return <I18nextProvider i18n={previewI18n}><OptionalUserNoteInput value={value} onChange={setValue} /></I18nextProvider>;
}

export function IntakeGuideAssetPreview() {
  const flow = useIntakeFlow(fixturePhoto);
  const [preferences, setPreferences] = useState<NonNullable<HomaIntakePayload["prefsUpdate"]>>({});
  const update = (part: Partial<NonNullable<HomaIntakePayload["prefsUpdate"]>>) => setPreferences((current) => ({ ...current, ...part }));
  return <I18nextProvider i18n={previewI18n}><IntakeGuide flow={flow} preferences={preferences} update={update} /></I18nextProvider>;
}

export function PhotoTipsBottomSheetAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><PhotoTipsBottomSheet open onClose={() => undefined} /></I18nextProvider>;
}

export function BadPhotoWarningAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><BadPhotoWarning open onRetry={() => undefined} onContinue={() => undefined} onClose={() => undefined} /></I18nextProvider>;
}

export function AnalysisLoadingScreenAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><AnalysisLoadingScreen imageUrl="/images/studio/example-good.webp" stage="در حال شناخت فضا؛ نمونهٔ محلی" onRetry={() => undefined} /></I18nextProvider>;
}

const conversationMessages: ChatMessage[] = DESKTOP_MESSAGES.map((message) => ({ ...message }));
const conversationGroups: ChipGroup[] = ANALYSIS_CHIP_GROUPS.map((group) => ({ ...group, chips: group.chips.map((chip) => ({ ...chip })) }));

function useLocalConversation() {
  const [value, setValue] = useState("نور ملایم‌تر و میز خلوت‌تر");
  const [groups, setGroups] = useState(conversationGroups);
  const onSelectChip = (groupId: string, chipId: string) => setGroups((current) => current.map((group) => ({
    ...group,
    selectedId: group.id === groupId ? chipId : group.selectedId,
  })));
  return { value, setValue, groups, onSelectChip };
}

export function ConversationPanelAssetPreview() {
  const local = useLocalConversation();
  return (
    <I18nextProvider i18n={previewI18n}>
      <div className="studio-workbench-page min-h-[780px] bg-surface-page p-6">
        <div className="studio-workbench">
          <section className="studio-workspace-panel flex h-[720px] flex-col overflow-hidden rounded-xl">
            <ConversationPanel
              messages={conversationMessages}
              chipGroups={local.groups}
              busy={false}
              failed={false}
              statusText=""
              value={local.value}
              onChange={local.setValue}
              onSend={() => undefined}
              onSelectChip={local.onSelectChip}
            />
          </section>
        </div>
      </div>
    </I18nextProvider>
  );
}

export function StudioConversationDrawerAssetPreview() {
  const [open, setOpen] = useState(true);
  const local = useLocalConversation();
  return (
    <I18nextProvider i18n={previewI18n}>
      <div className="min-h-[700px] bg-surface-page p-6">
        {!open && <button className="min-h-11 border border-border-subtle px-4 py-2" type="button" onClick={() => setOpen(true)}>بازکردن گفت‌وگو</button>}
        <StudioConversationDrawer
          open={open}
          onOpenChange={setOpen}
          compact
          messages={conversationMessages}
          chipGroups={local.groups}
          busy={false}
          failed={false}
          statusText=""
          value={local.value}
          onChange={local.setValue}
          onSend={() => undefined}
          onSelectChip={local.onSelectChip}
        />
      </div>
    </I18nextProvider>
  );
}

const findings: RoomFinding[] = ANALYSIS_PINS.filter((pin) => pin.status === "good" || pin.status === "bad").map((pin) => ({
  id: pin.id,
  label: pin.label,
  pinLabel: pin.label,
  status: pin.status === "good" ? "good" : "bad",
  description: pin.description ?? pin.label,
  x: pin.x,
  y: pin.y,
}));

export function ChatBubbleAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><div className="space-y-5"><ChatBubble message={conversationMessages[1]} /><ChatBubble message={conversationMessages[0]} /></div></I18nextProvider>;
}

export function SystemEventAssetPreview() {
  const message: ChatMessage = { id: "local-event", role: "assistant", kind: "event", eventKind: "info", text: "تحلیل نمونه آماده است" };
  return <I18nextProvider i18n={previewI18n}><SystemEvent message={message} /></I18nextProvider>;
}

export function MessageInputAssetPreview() {
  const [value, setValue] = useState("نور را کمی گرم‌تر کن");
  return <I18nextProvider i18n={previewI18n}><MessageInput placeholder="پیامت رو بنویس…" value={value} onChange={setValue} onSend={() => undefined} /></I18nextProvider>;
}

export function ChatThreadAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><ChatThread messages={conversationMessages} chipGroups={conversationGroups} onSelectChip={() => undefined} busy={false} findings={findings} /></I18nextProvider>;
}

export function FindingsListAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><FindingsList findings={findings} /></I18nextProvider>;
}

export function FindingsMessageAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><FindingsMessage findings={findings} /></I18nextProvider>;
}

export function TypingDotsAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><TypingDots /></I18nextProvider>;
}

export function RenderingIndicatorAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><RenderingIndicator /></I18nextProvider>;
}

export function StudioDiscoveryAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <StudioDiscovery
        plan={null}
        analysisPreview={null}
        originalImage={null}
        sessionId={null}
        busy
        error={null}
        resultAvailable={false}
        conceptImage={null}
        autoRevealImage={null}
        stage="پیش‌نمایش محلی: در حال شناخت فضا"
        onRetry={() => undefined}
        onComplete={() => undefined}
        onNew={() => undefined}
        onDiscuss={() => undefined}
      />
    </I18nextProvider>
  );
}

export function HomaLoadingExperienceAssetPreview() {
  const props: HomaLoadingProps = {
    jobId: "design-system-loading",
    originalImage: null,
    analysis: null,
    plan: null,
    busy: true,
    stageKey: "analyze",
    statusLabel: "پیش‌نمایش محلی: در حال شناخت فضا",
    error: null,
    complete: false,
    onComplete: () => undefined,
    onRetry: () => undefined,
  };
  return <I18nextProvider i18n={previewI18n}><HomaLoadingExperience {...props} /></I18nextProvider>;
}

export function ContextLockAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><ContextLock projectName="نشیمن نمونه" targetStyle="گرمای طبیعی" /></I18nextProvider>;
}

export function DiscoveryProgressAssetPreview({ hasAnalysis = false, hasPlan = false, done = false, failed = false }: { hasAnalysis?: boolean; hasPlan?: boolean; done?: boolean; failed?: boolean }) {
  return <I18nextProvider i18n={previewI18n}><DiscoveryProgressPreview hasAnalysis={hasAnalysis} hasPlan={hasPlan} done={done} failed={failed} /></I18nextProvider>;
}

function DiscoveryProgressPreview({ hasAnalysis, hasPlan, done, failed }: { hasAnalysis: boolean; hasPlan: boolean; done: boolean; failed: boolean }) {
  return <DiscoveryProgress hasAnalysis={hasAnalysis} hasPlan={hasPlan} done={done} failed={failed} running={!done && !failed} />;
}

export function InitialAnalysisLoadingAssetPreview() {
  return <I18nextProvider i18n={previewI18n}><InitialAnalysisLoading /></I18nextProvider>;
}

export function DiscoveryLoadingAssetPreview({ hasPlan = false }: { hasPlan?: boolean }) {
  return <I18nextProvider i18n={previewI18n}><DiscoveryLoading hasPlan={hasPlan} /></I18nextProvider>;
}
