import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { Alert, AlertDescription, AlertTitle } from "../../../../src/components/ui/alert";
import { EmptyGallery } from "../../../../src/components/account/EmptyGallery";
import { HomaLoader } from "../../../../src/components/HomaLoader";
import { ProgressScreen } from "../../../../src/components/ProgressScreen";
import { InlineFeedbackWidget } from "../../../../src/components/InlineFeedbackWidget";
import { LoadingAnnouncement, LoadingStatus, Spinner, SpinnerRing } from "../../../../src/components/ui/loading";
import { Progress } from "../../../../src/components/ui/progress";
import { Skeleton } from "../../../../src/components/ui/skeleton";
import { StatePanel } from "../../../../src/components/ui/state-panel";
import { AlertCircle } from "lucide-react";
import Boardintro from "./BoardIntro";
import BoardLoading from "./BoardLoading";
import BoardStates from "./BoardStates";
import BoardProgress from "./BoardProgress";
import BoardHomaLoader from "./BoardHomaLoader";
import BoardProgressScreen from "./BoardProgressScreen";
import BoardDebt from "./BoardDebt";
import {
  EmptyGalleryAssetPreview,
  EmptyStateAssetPreview,
  ErrorStateAssetPreview,
  HomaLoaderAssetPreview,
  InlineFeedbackWidgetAssetPreview,
  ProgressScreenProcessingPreview,
  ProgressScreenUploadPreview,
} from "./FeedbackAssetPreviews";

export default function FeedbackCanvas() {
  return (
    <Canvas name="feedback" backgroundColor="#232323">
      <Storyboard
        id="FeedbackIntro"
        name="Feedback — Intro"
        component={Boardintro}
        layout={{ x: 0, y: 0, width: 1100, height: 1100 }}
      />
      <Storyboard
        id="FeedbackLoading"
        name="Feedback — Loading"
        component={BoardLoading}
        layout={{ x: 1150, y: 0, width: 1000, height: 1100 }}
      />
      <Storyboard
        id="FeedbackStates"
        name="Feedback — Alerts and content states"
        component={BoardStates}
        layout={{ x: 2200, y: 0, width: 1000, height: 1600 }}
      />
      <Storyboard
        id="FeedbackProgress"
        name="Feedback — Progress"
        component={BoardProgress}
        layout={{ x: 0, y: 1300, width: 1000, height: 700 }}
      />
      <Storyboard
        id="FeedbackHomaLoader"
        name="Feedback — HomaLoader"
        component={BoardHomaLoader}
        layout={{ x: 1050, y: 1300, width: 1000, height: 800 }}
      />
      <Storyboard
        id="FeedbackProgressScreen"
        name="Feedback — Try-On ProgressScreen"
        component={BoardProgressScreen}
        layout={{ x: 2100, y: 1300, width: 1100, height: 2050 }}
      />
      <Storyboard
        id="FeedbackDebt"
        name="Feedback — Design System Debt"
        component={BoardDebt}
        layout={{ x: 0, y: 2100, width: 1100, height: 1000 }}
      />
    </Canvas>
  );
}

defineAsset(Alert, {
  libraries: ["Design System"],
  usageInstructions: "A localized status or error message near the affected content. Use StatePanel when the message replaces a whole content area.",
  variants: {
    Default: {
      render: () => (
        <Alert>
          <AlertTitle>تغییرات ذخیره شد</AlertTitle>
          <AlertDescription>آخرین ویرایش در حساب شما نگه‌داری شد.</AlertDescription>
        </Alert>
      ),
    },
    Destructive: {
      render: () => (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>بارگذاری انجام نشد</AlertTitle>
          <AlertDescription>اتصال را بررسی کنید و دوباره تلاش کنید.</AlertDescription>
        </Alert>
      ),
    },
  },
});

defineAsset(Skeleton, {
  libraries: ["Design System"],
  usageInstructions: "A quiet placeholder that preserves the shape of content while it loads; size it to the real content block.",
  variants: {
    CardImage: { props: { className: "aspect-[4/3] w-full" } },
    Avatar: { props: { className: "size-12 rounded-full" } },
    TextLine: { props: { className: "h-4 w-3/4" } },
  },
});

defineAsset(LoadingStatus, {
  libraries: ["Design System"],
  usageInstructions: "A persistent polite live region for loading status text, placed outside any aria-busy region.",
  variants: {
    Default: { props: { children: "در حال دریافت محصولات…" } },
    WithSpinner: {
      render: () => <LoadingStatus className="flex items-center gap-2"><Spinner size={18} />در حال ذخیرهٔ تغییرات…</LoadingStatus>,
    },
  },
});

defineAsset(LoadingAnnouncement, {
  libraries: ["Design System"],
  usageInstructions: "A delayed loading announcement for first mount, so assistive technology registers the empty live region before its message is inserted.",
  variants: {
    Default: { props: { children: "در حال آماده‌سازی فضای شما…" } },
  },
});

defineAsset(Spinner, {
  libraries: ["Design System"],
  usageInstructions: "A compact decorative loading indicator; pair with LoadingStatus or another accessible label rather than using it alone.",
  variants: {
    Default: { props: { size: 20 } },
    Small: { props: { size: 14 } },
  },
});

defineAsset(SpinnerRing, {
  libraries: ["Design System"],
  usageInstructions: "A CSS-only compact circular loading mark for simple inline busy states; provide accessible status text alongside it.",
  variants: { Default: { props: {} } },
});

defineAsset(Progress, {
  libraries: ["Design System"],
  usageInstructions: "Accessible measured or indeterminate progress for uploads and operations; provide an accessible name and omit value when progress is unknown.",
  variants: {
    Measured: { props: { value: 45, max: 100, "aria-label": "پیشرفت بارگذاری فایل" } },
    Indeterminate: { props: { value: null, max: 100, "aria-label": "پیشرفت ساخت تصویر" } },
    CustomMaximum: { props: { value: 6, max: 8, "aria-label": "پیشرفت ساخت تصویر" } },
  },
});

defineAsset(StatePanel, {
  libraries: ["Design System"],
  usageInstructions: "A centered empty or error state that occupies a whole content area. Keep title, description, heading level, and the retry or navigation action with the caller.",
  variants: {
    Empty: {
      render: () => <EmptyStateAssetPreview />,
    },
    Error: {
      render: () => <ErrorStateAssetPreview />,
    },
  },
});

defineAsset(EmptyGallery, {
  libraries: ["Design System"],
  usageInstructions: "The account gallery's empty state with its real Studio navigation action; render inside the app i18n provider and router.",
  variants: { Default: { render: () => <EmptyGalleryAssetPreview /> } },
});

defineAsset(HomaLoader, {
  libraries: ["Design System"],
  usageInstructions: "The app's full-screen loading cover with its localized live announcement. Render with the i18n provider and keep it for application-level waiting states.",
  variants: { Default: { render: () => <HomaLoaderAssetPreview /> } },
});

defineAsset(ProgressScreen, {
  libraries: ["Design System"],
  usageInstructions: "The Try-On multi-step creation screen. Supply the real step labels, tips, active step, upload progress, and background from the caller; render inside the app i18n provider.",
  variants: {
    Uploading: { render: () => <ProgressScreenUploadPreview /> },
    Processing: { render: () => <ProgressScreenProcessingPreview /> },
  },
});

defineAsset(InlineFeedbackWidget, {
  libraries: ["Design System"],
  usageInstructions: "Result feedback controls for an existing Try-On image or Studio session. Supply the real result ID in an app with its i18n provider; the canvas asset variant is a disabled reference using a synthetic ID and must not be used as a submit-ready fixture.",
  variants: {
    DisabledReference: { render: () => <InlineFeedbackWidgetAssetPreview /> },
  },
});
