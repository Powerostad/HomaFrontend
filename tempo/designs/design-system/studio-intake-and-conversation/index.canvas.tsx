import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import "../../../../src/pages/RoomRedesign/journey.css";
import "../../../../src/pages/RoomRedesign/workbench.css";
import "../../../../src/pages/RoomRedesign/studio-conversation.css";
import "../../../../src/pages/RoomRedesign/discovery.css";
import { HomaIntakeFlow } from "../../../../src/pages/RoomRedesign/intake/HomaIntakeFlow";
import { StudioHomeIntake } from "../../../../src/pages/RoomRedesign/intake/StudioHomeIntake";
import { StudioHomeIntakePreview } from "./StudioHomeIntakePreview";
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
import { ConversationPanel, MessageText } from "../../../../src/pages/RoomRedesign/components/ConversationPanel";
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
import { BoardIntro } from "./BoardIntro";
import { BoardIntake } from "./BoardIntake";
import { BoardGuidance } from "./BoardGuidance";
import { BoardPhotoTips } from "./BoardPhotoTips";
import { BoardBadPhotoWarning } from "./BoardBadPhotoWarning";
import { BoardLegacyAnalysis } from "./BoardLegacyAnalysis";
import { BoardLegacyLoading } from "./BoardLegacyLoading";
import { BoardDiscovery } from "./BoardDiscovery";
import { BoardConversation } from "./BoardConversation";
import { BoardConversationDrawer } from "./BoardConversationDrawer";
import { BoardChatPrimitives } from "./BoardChatPrimitives";
import { BoardContextLock } from "./BoardContextLock";
import { BoardExceptions } from "./BoardExceptions";
import {
  AnalysisLoadingScreenAssetPreview,
  BadPhotoWarningAssetPreview,
  ChatBubbleAssetPreview,
  ChatThreadAssetPreview,
  ContextLockAssetPreview,
  ConversationPanelAssetPreview,
  DiscoveryLoadingAssetPreview,
  DiscoveryProgressAssetPreview,
  FindingsListAssetPreview,
  FindingsMessageAssetPreview,
  GoalChipsAssetPreview,
  HomaLoadingExperienceAssetPreview,
  IntakeGuideAssetPreview,
  LegacyHomaIntakeFlowAssetPreview,
  MessageInputAssetPreview,
  OptionalUserNoteAssetPreview,
  PhotoIntakeScreenAssetPreview,
  PhotoPickerAssetPreview,
  PhotoReviewContextAssetPreview,
  PhotoTipsBottomSheetAssetPreview,
  RenderingIndicatorAssetPreview,
  RoomTypeSelectorAssetPreview,
  StudioConversationDrawerAssetPreview,
  StudioDiscoveryAssetPreview,
  SystemEventAssetPreview,
  TypingDotsAssetPreview,
  InitialAnalysisLoadingAssetPreview,
} from "./AssetPreviews";

export default function StudioIntakeAndConversationCanvas() {
  return (
    <Canvas name="Studio Intake and Conversation">
      <Storyboard id="StudioIntakeIntro" name="Studio Intake and Conversation · Intro" component={BoardIntro} layout={{ x: 0, y: 0, width: 1200, height: 1500 }} />
      <Storyboard id="StudioIntakeScreens" name="Intake · Photo and context" component={BoardIntake} layout={{ x: 1250, y: 0, width: 1450, height: 1800 }} />
      <Storyboard id="StudioIntakeGuidance" name="Intake · Guided help" component={BoardGuidance} layout={{ x: 2750, y: 0, width: 1100, height: 1000 }} />
      <Storyboard id="StudioPhotoTips" name="Intake · Photo tips" component={BoardPhotoTips} layout={{ x: 3900, y: 0, width: 1000, height: 1100 }} />
      <Storyboard id="StudioBadPhotoWarning" name="Intake · Photo warning" component={BoardBadPhotoWarning} layout={{ x: 4950, y: 0, width: 1000, height: 1100 }} />
      <Storyboard id="StudioLegacyAnalysis" name="Intake · Legacy analysis loading" component={BoardLegacyAnalysis} layout={{ x: 6000, y: 0, width: 1000, height: 1100 }} />
      <Storyboard id="StudioLegacyLoadingPieces" name="Loading · Unused components" component={BoardLegacyLoading} layout={{ x: 0, y: 1850, width: 1350, height: 1500 }} />
      <Storyboard id="StudioDiscoveryLoading" name="Discovery · Current loading experience" component={BoardDiscovery} layout={{ x: 1400, y: 1850, width: 1350, height: 1500 }} />
      <Storyboard id="StudioConversationPanel" name="Conversation · Messages and composer" component={BoardConversation} layout={{ x: 2800, y: 1850, width: 1300, height: 1450 }} />
      <Storyboard id="StudioConversationDrawer" name="Conversation · Mobile drawer" component={BoardConversationDrawer} layout={{ x: 4150, y: 1850, width: 1250, height: 1300 }} />
      <Storyboard id="StudioChatPrimitives" name="Conversation · Legacy chat primitives" component={BoardChatPrimitives} layout={{ x: 5450, y: 1850, width: 1400, height: 1900 }} />
      <Storyboard id="StudioContextLock" name="Studio · Context lock" component={BoardContextLock} layout={{ x: 0, y: 3400, width: 1000, height: 800 }} />
      <Storyboard id="StudioExceptions" name="Studio Intake and Conversation · Scope and exceptions" component={BoardExceptions} layout={{ x: 1050, y: 3400, width: 1450, height: 2000 }} />
    </Canvas>
  );
}

defineAsset(StudioHomeIntake, {
  libraries: ["Design System"],
  usageInstructions: "The active /studio guest intake for choosing a room photo, describing the request, and reviewing it before sign-in. The local preset stops at the guest handoff and does not upload the image.",
  variants: { GuestPhotoIntake: { render: () => <StudioHomeIntakePreview /> } },
});

defineAsset(HomaIntakeFlow, {
  libraries: ["Design System"],
  usageInstructions: "Legacy two-step pre-analysis flow with local image preparation. It has no current route caller; use StudioHomeIntake for the active /studio entry flow.",
  variants: { LegacyLocalFlow: { render: () => <LegacyHomaIntakeFlowAssetPreview /> } },
});

defineAsset(PhotoPicker, {
  libraries: ["Design System"],
  usageInstructions: "Hidden local image input with a render-prop trigger. It reports the selected File to its caller; it does not upload the image itself.",
  variants: { LocalImageChooser: { render: () => <PhotoPickerAssetPreview /> } },
});

defineAsset(PhotoIntakeScreen, {
  libraries: ["Design System"],
  usageInstructions: "Legacy photo capture entry for HomaIntakeFlow; use only when maintaining that flow. The current /studio route uses StudioHomeIntake.",
  variants: { EmptyPhoto: { render: () => <PhotoIntakeScreenAssetPreview /> } },
});

defineAsset(PhotoReviewContextScreen, {
  libraries: ["Design System"],
  usageInstructions: "Legacy review screen for one selected room photo, structured goals and optional notes. No current route mounts it; use StudioHomeIntake for the active /studio intake.",
  variants: { LocalRoomFixture: { render: () => <PhotoReviewContextAssetPreview /> } },
});

defineAsset(GoalChips, {
  libraries: ["Design System"],
  usageInstructions: "Legacy multi-select goals for PhotoReviewContextScreen. The canvas uses the current GOALS constant; current /studio uses its own intent options.",
  variants: { SelectedGoals: { render: () => <GoalChipsAssetPreview /> } },
});

defineAsset(RoomTypeSelector, {
  libraries: ["Design System"],
  usageInstructions: "Legacy room type selector for PhotoReviewContextScreen. Its option set currently contains only the studio host value; current /studio does not mount it.",
  variants: { SelectedStudio: { render: () => <RoomTypeSelectorAssetPreview /> } },
});

defineAsset(OptionalUserNoteInput, {
  libraries: ["Design System"],
  usageInstructions: "Legacy optional note field for PhotoReviewContextScreen. Current /studio gathers its note in StudioHomeIntake.",
  variants: { DraftNote: { render: () => <OptionalUserNoteAssetPreview /> } },
});

defineAsset(IntakeGuide, {
  libraries: ["Design System"],
  usageInstructions: "Unreferenced five-step legacy help dialog. Keep for source maintenance only; StudioHomeIntake owns the current photo guide.",
  variants: { GuidedHelp: { render: () => <IntakeGuideAssetPreview /> } },
});

defineAsset(PhotoTipsBottomSheet, {
  libraries: ["Design System"],
  usageInstructions: "Legacy photo guidance drawer from HomaIntakeFlow. The active StudioHomeIntake has its own guide dialog; do not treat this as the current route surface.",
  variants: { PhotoTips: { render: () => <PhotoTipsBottomSheetAssetPreview /> } },
});

defineAsset(BadPhotoWarning, {
  libraries: ["Design System"],
  usageInstructions: "Legacy small-photo decision drawer from HomaIntakeFlow. Its actions belong to the caller; current /studio uses local photo-quality hints instead.",
  variants: { RetryOrContinue: { render: () => <BadPhotoWarningAssetPreview /> } },
});

defineAsset(AnalysisLoadingScreen, {
  libraries: ["Design System"],
  usageInstructions: "Legacy presentational analysis screen with a retry callback. No current route mounts it; current loading uses StudioDiscovery.",
  variants: { LocalSample: { render: () => <AnalysisLoadingScreenAssetPreview /> } },
});

defineAsset(ConversationPanel, {
  libraries: ["Design System"],
  usageInstructions: "Current conversation panel for saved messages, structured questions and a message composer. Keep sending and chip-selection handlers in the owner; do not connect library previews to the chat service.",
  variants: { LocalConversation: { render: () => <ConversationPanelAssetPreview /> } },
});

defineAsset(MessageText, {
  libraries: ["Design System"],
  usageInstructions: "Escaped Studio text used by conversations, design plans, and product descriptions. Pass plain text with the supported simple formatting.",
  variants: {
    DesignReply: { props: { text: "عکس اتاق نشیمن شما رو تحلیل کردم. نقاط قوت و ضعف اصلی رو مشخص کردم. از کدوم قسمت می‌خوای شروع کنیم؟" } },
  },
});

defineAsset(StudioConversationDrawer, {
  libraries: ["Design System"],
  usageInstructions: "Current responsive conversation drawer around ConversationPanel. Supply open state and local focus behavior at the owning route; preview callbacks are inert.",
  variants: { MobileDrawer: { render: () => <StudioConversationDrawerAssetPreview /> } },
});

defineAsset(ChatBubble, {
  libraries: ["Design System"],
  usageInstructions: "Legacy single message surface from chat.tsx; use ConversationPanel for the current conversation flow.",
  variants: {
    User: { render: () => <ChatBubbleAssetPreview /> },
  },
});

defineAsset(SystemEvent, {
  libraries: ["Design System"],
  usageInstructions: "Legacy centered operational event inside chat.tsx. Events should remain distinct from assistant-authored messages.",
  variants: { Informational: { render: () => <SystemEventAssetPreview /> } },
});

defineAsset(MessageInput, {
  libraries: ["Design System"],
  usageInstructions: "Legacy compact single-line chat composer from chat.tsx. Use the current ConversationPanel composer for new conversation surfaces; keep callbacks in the caller.",
  variants: { Draft: { render: () => <MessageInputAssetPreview /> } },
});

defineAsset(ChatThread, {
  libraries: ["Design System"],
  usageInstructions: "Legacy grouped chat body from chat.tsx. The current RoomRedesign flow uses ConversationPanel; keep network and session state outside this thread.",
  variants: { LocalThread: { render: () => <ChatThreadAssetPreview /> } },
});

defineAsset(FindingsList, {
  libraries: ["Design System"],
  usageInstructions: "Legacy inline room findings list. Its fixture uses existing ANALYSIS_PINS sample content; do not describe it as a live room result.",
  variants: { LocalFindings: { render: () => <FindingsListAssetPreview /> } },
});

defineAsset(FindingsMessage, {
  libraries: ["Design System"],
  usageInstructions: "Legacy room findings rendered inline in a chat turn. Use only with actual findings from the owning analysis flow.",
  variants: { LocalFindings: { render: () => <FindingsMessageAssetPreview /> } },
});

defineAsset(TypingDots, {
  libraries: ["Design System"],
  usageInstructions: "Legacy assistant typing status from chat.tsx. Use only while the owning conversation reports a pending response.",
  variants: { PendingReply: { render: () => <TypingDotsAssetPreview /> } },
});

defineAsset(RenderingIndicator, {
  libraries: ["Design System"],
  usageInstructions: "Legacy image-render status from chat.tsx. Use only when the image renderer is actually running; the visual itself does not report progress.",
  variants: { Rendering: { render: () => <RenderingIndicatorAssetPreview /> } },
});

defineAsset(StudioDiscovery, {
  libraries: ["Design System"],
  usageInstructions: "Current RoomRedesign analysis and loading route. Keep real session, photo, analysis, plan and callbacks at RoomRedesignPage; use null session and no result for a safe preview.",
  variants: { NoSessionPreview: { render: () => <StudioDiscoveryAssetPreview /> } },
});

defineAsset(HomaLoadingExperience, {
  libraries: ["Design System"],
  usageInstructions: "Production loading shell used by StudioDiscovery. Render saved analysis only when supplied by the session owner; the default preview has no user image or result.",
  variants: { LocalLoading: { render: () => <HomaLoadingExperienceAssetPreview /> } },
});

defineAsset(InitialAnalysisLoading, {
  libraries: ["Design System"],
  usageInstructions: "Unreferenced presentational loading copy retained in RoomRedesign; current initial analysis is shown through StudioDiscovery.",
  variants: { Pending: { render: () => <InitialAnalysisLoadingAssetPreview /> } },
});

defineAsset(DiscoveryLoading, {
  libraries: ["Design System"],
  usageInstructions: "Unreferenced presentational discovery state retained in RoomRedesign; current discovery is shown through StudioDiscovery.",
  variants: {
    BeforePlan: { render: () => <DiscoveryLoadingAssetPreview /> },
    PlanSaved: { render: () => <DiscoveryLoadingAssetPreview hasPlan /> },
  },
});

defineAsset(DiscoveryProgress, {
  libraries: ["Design System"],
  usageInstructions: "Unreferenced milestone progress row. Pass only accepted analysis, saved-plan and terminal state; elapsed time must never advance milestones.",
  variants: {
    Initial: { render: () => <DiscoveryProgressAssetPreview /> },
    AnalysisAccepted: { render: () => <DiscoveryProgressAssetPreview hasAnalysis /> },
    PlanSaved: { render: () => <DiscoveryProgressAssetPreview hasAnalysis hasPlan /> },
    Complete: { render: () => <DiscoveryProgressAssetPreview hasAnalysis hasPlan done /> },
    Failed: { render: () => <DiscoveryProgressAssetPreview failed /> },
  },
});

defineAsset(ContextLock, {
  libraries: ["Design System"],
  usageInstructions: "Presentational project and style context bar with mobile and desktop density. No current app call site was found; keep the two values supplied by the caller.",
  variants: { Mobile: { props: { projectName: "نشیمن نمونه", targetStyle: "گرمای طبیعی" } }, Desktop: { props: { projectName: "نشیمن نمونه", targetStyle: "گرمای طبیعی", variant: "desktop" } } },
});
