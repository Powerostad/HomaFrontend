import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { Avatar, AvatarFallback, AvatarImage } from "../../../../src/components/ui/avatar";
import { Badge } from "../../../../src/components/ui/badge";
import { Chip, ChipRow, HeaderBadge, HomaAvatar } from "../../../../src/pages/RoomRedesign/components/chat";
import { BoardIdentity } from "./BoardIdentity";
import { BoardVariants } from "./BoardVariants";
import { BoardChips } from "./BoardChips";
import { BoardDebt } from "./BoardDebt";
import {
  ChipCardAssetPreview,
  ChipPillAssetPreview,
  ChipSelectedAssetPreview,
  GridRowAssetPreview,
  SuggestionRowAssetPreview,
} from "./ChipAssetPreviews";

export default function IdentityStatusCanvas() {
  return (
    <Canvas name="Identity and status">
      <Storyboard
        id="IdentityStatusIntro"
        name="Identity and status · Intro"
        component={BoardIdentity}
        layout={{ x: 0, y: 0 }}
      />
      <Storyboard
        id="IdentityStatusVariants"
        name="Identity and status · Badge and Avatar"
        component={BoardVariants}
        layout={{ x: 1120, y: 0 }}
      />
      <Storyboard
        id="IdentityStatusChips"
        name="Identity and status · Choice chips"
        component={BoardChips}
        layout={{ x: 2240, y: 0 }}
      />
      <Storyboard
        id="IdentityStatusDebt"
        name="Identity and status · Design System Debt"
        component={BoardDebt}
        layout={{ x: 3360, y: 0 }}
      />
    </Canvas>
  );
}

defineAsset(Badge, {
  libraries: ["Design System"],
  usageInstructions: "Compact inline status labels with one of the shared surface variants. Use a button for actions.",
  variants: {
    Default: { props: { variant: "default", children: "پیشنهادی" } },
    Secondary: { props: { variant: "secondary", children: "پیشنهادی" } },
    Destructive: { props: { variant: "destructive", children: "ضروری" } },
    Outline: { props: { variant: "outline", children: "مرحله بعد" } },
  },
});

defineAsset(Avatar, {
  libraries: ["Design System"],
  usageInstructions: "Circular image identity with an accessible image label and a fallback. Use HomaAvatar for the Room Redesign assistant mark.",
  variants: {
    Homa: {
      render: () => (
        <Avatar>
          <AvatarImage src="/icons/homa-icon-192.png" alt="هما" />
          <AvatarFallback>هما</AvatarFallback>
        </Avatar>
      ),
    },
  },
});

defineAsset(HeaderBadge, {
  libraries: ["Design System"],
  usageInstructions: "Square Room Redesign header mark with the default Sparkles icon and charcoal surface.",
  variants: {
    Default: { props: {} },
  },
});

defineAsset(HomaAvatar, {
  libraries: ["Design System"],
  usageInstructions: "Room Redesign assistant identity mark. The default 28px size aligns the run gutter and message bubbles.",
  variants: {
    Default: { props: {} },
  },
});

defineAsset(Chip, {
  libraries: ["Design System"],
  usageInstructions: "Room Redesign choice chip. Render within the app i18n provider. Use the pill variant for inline choices and card for grid choices.",
  variants: {
    Suggestion: { render: () => <ChipPillAssetPreview /> },
    Selected: { render: () => <ChipSelectedAssetPreview /> },
    Card: { render: () => <ChipCardAssetPreview /> },
  },
});

defineAsset(ChipRow, {
  libraries: ["Design System"],
  usageInstructions: "A question and its related Room Redesign choice chips. Render within the app i18n provider and provide the complete group.",
  variants: {
    Suggestions: { render: () => <SuggestionRowAssetPreview /> },
    Grid: { render: () => <GridRowAssetPreview /> },
  },
});
