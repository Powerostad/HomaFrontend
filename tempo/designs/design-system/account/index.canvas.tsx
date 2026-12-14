import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { ResultCard } from "../../../../src/components/account/ResultCard";
import { AccountIntro } from "./BoardIntro";
import { AccountGallery } from "./BoardGallery";
import { AccountDesignSystemDebt } from "./BoardDebt";
import {
  ResultCardPinnedAssetPreview,
  ResultCardUnpinnedAssetPreview,
} from "./AccountAssetPreviews";

export default function AccountCanvas() {
  return (
    <Canvas name="Account and Authentication">
      <Storyboard
        id="AccountIntro"
        name="Account and authentication — Intro"
        component={AccountIntro}
        layout={{ x: 0, y: 0 }}
      />
      <Storyboard
        id="AccountGallery"
        name="Account and authentication — Gallery cards"
        component={AccountGallery}
        layout={{ x: 1180, y: 0 }}
      />
      <Storyboard
        id="AccountDebt"
        name="Account and authentication — Design System Debt"
        component={AccountDesignSystemDebt}
        layout={{ x: 2360, y: 0 }}
      />
    </Canvas>
  );
}

defineAsset(ResultCard, {
  libraries: ["Design System"],
  usageInstructions: "A saved Try-On or Studio result tile for an authenticated user's gallery. Keep item data and pin, share, open, and delete behavior with the account page; the library presets use a local sample and no-op callbacks.",
  variants: {
    "Pinned studio sample": { render: () => <ResultCardPinnedAssetPreview /> },
    "Unpinned studio sample": { render: () => <ResultCardUnpinnedAssetPreview /> },
  },
});
