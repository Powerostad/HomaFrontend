import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { BilingualSwitch } from "../../../../src/components/BilingualSwitch";
import { ContextBar } from "../../../../src/components/ContextBar";
import LanguageSwitcher from "../../../../src/components/LanguageSwitcher";
import { SSRContextBar } from "../../../../src/components/seo/SSRContextBar";
import { Breadcrumb } from "../../../../src/components/ui/breadcrumb";
import { Tabs } from "../../../../src/components/ui/tabs";
import { BilingualSwitchAssetPreview, ContextBarAssetPreview, LanguageSwitcherAssetPreview, SSRContextBarAssetPreview } from "./AssetPreviews";
import { BreadcrumbExample } from "./BoardPaths";
import { NavigationDebt } from "./BoardDebt";
import { NavigationIntro, TabsExample } from "./BoardIntro";
import { NavigationLanguage } from "./BoardLanguage";
import { NavigationPaths } from "./BoardPaths";
import { TabsComposition } from "./BoardTabs";

export default function NavigationCanvas() {
  return (
    <Canvas name="Navigation" backgroundColor="#232323">
      <Storyboard
        id="NavigationIntro"
        name="Navigation · Intro"
        component={NavigationIntro}
        layout={{ x: 0, y: 0, width: 1200, height: 950 }}
      />
      <Storyboard
        id="NavigationPaths"
        name="Navigation · Breadcrumb and context path"
        component={NavigationPaths}
        layout={{ x: 1320, y: 0, width: 1200, height: 1500 }}
      />
      <Storyboard
        id="NavigationTabs"
        name="Navigation · Tabs composition and states"
        component={TabsComposition}
        layout={{ x: 2640, y: 0, width: 1200, height: 1100 }}
      />
      <Storyboard
        id="NavigationLanguage"
        name="Navigation · Language switching"
        component={NavigationLanguage}
        layout={{ x: 3960, y: 0, width: 1200, height: 1200 }}
      />
      <Storyboard
        id="NavigationDebt"
        name="Design System Debt"
        component={NavigationDebt}
        layout={{ x: 5280, y: 0, width: 1450, height: 1600 }}
      />
    </Canvas>
  );
}

defineAsset(Tabs, {
  libraries: ["Design System"],
  usageInstructions: "Composable tab navigation for switching among related panels. Use links for route navigation.",
  variants: {
    Overview: { render: () => <TabsExample /> },
  },
});

defineAsset(Breadcrumb, {
  libraries: ["Design System"],
  usageInstructions: "Composable breadcrumb path for page hierarchy; use ContextBar for the compact Try-On header row.",
  variants: {
    UploadPath: { render: () => <BreadcrumbExample /> },
  },
});

defineAsset(ContextBar, {
  libraries: ["Design System"],
  usageInstructions: "Compact page context row used below the Try-On header. Render inside the app i18n provider and a React Router context.",
  variants: {
    UploadPath: { render: () => <ContextBarAssetPreview /> },
  },
});

defineAsset(SSRContextBar, {
  libraries: ["Design System"],
  usageInstructions: "SSR-safe compact context row with crawler-visible hrefs; use for server-rendered public content. Render inside i18n and router providers.",
  variants: {
    UploadPath: { render: () => <SSRContextBarAssetPreview /> },
  },
});

defineAsset(LanguageSwitcher, {
  libraries: ["Design System"],
  usageInstructions: "Dropdown menu for choosing among fa, ar, en and tr. Use BilingualSwitch for the one-tap opposite-language shortcut.",
  variants: {
    Default: { render: () => <LanguageSwitcherAssetPreview /> },
    Compact: { render: () => <LanguageSwitcherAssetPreview variant="compact" /> },
    Full: { render: () => <LanguageSwitcherAssetPreview variant="full" /> },
  },
});

defineAsset(BilingualSwitch, {
  libraries: ["Design System"],
  usageInstructions: "Accessible shortcut to the alternate language. Render inside the app i18n provider; do not use as a replacement for the complete language menu.",
  variants: {
    PersianToEnglish: { render: () => <BilingualSwitchAssetPreview /> },
    EnglishToPersian: { render: () => <BilingualSwitchAssetPreview english /> },
  },
});
