import { defineAsset } from "tempo-sdk/assets";
import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { Footer } from "../../../../src/components/Footer";
import { HomeNavigation } from "../../../../src/components/HomeNavigation";
import { Logo } from "../../../../src/components/Logo";
import { PublicChromeHeader } from "../../../../src/seo/PublicChrome";
import { SSRFooter } from "../../../../src/components/seo/SSRFooter";
import { Sidebar } from "../../../../src/components/ui/sidebar";
import { AppShellIntro } from "./BoardIntro";
import { AppShellDebt } from "./BoardDebt";
import { GuestHomeDesktop, GuestHomeMobile } from "./BoardHome";
import { PublicFaqDesktop, PublicFaqMobile } from "./BoardPublic";
import { SidebarExpanded, SidebarCollapsed } from "./BoardSidebar";
import { PublicChromePieces } from "./BoardChrome";
import { WordmarkVariants } from "./BoardWordmark";
import { AppShellProviders } from "./AppShellProviders";

export default function AppShellCanvas() {
  return (
    <Canvas name="App Shell">
      <Storyboard id="AppShellIntro" name="App Shell — Composition & Boundaries" component={AppShellIntro} layout={{ x: 0, y: 0, width: 1100, height: 980 }} />
      <Storyboard id="GuestHomeDesktop" name="Public Home — Desktop" component={GuestHomeDesktop} layout={{ x: 1150, y: 0, width: 1440, height: 1000 }} />
      <Storyboard id="GuestHomeMobile" name="Public Home — Mobile" component={GuestHomeMobile} layout={{ x: 2640, y: 0, width: 390, height: 844 }} responsive />
      <Storyboard id="PublicFaqDesktop" name="Public Document — Desktop" component={PublicFaqDesktop} layout={{ x: 0, y: 1030, width: 1440, height: 1000 }} />
      <Storyboard id="PublicFaqMobile" name="Public Document — Mobile" component={PublicFaqMobile} layout={{ x: 1490, y: 1030, width: 390, height: 844 }} responsive />
      <Storyboard id="GenericSidebarExpanded" name="Generic Sidebar — Expanded" component={SidebarExpanded} layout={{ x: 1950, y: 1030, width: 1120, height: 760 }} />
      <Storyboard id="GenericSidebarCollapsed" name="Generic Sidebar — Collapsed" component={SidebarCollapsed} layout={{ x: 3100, y: 1030, width: 850, height: 760 }} />
      <Storyboard id="PublicChromePieces" name="Public Chrome — Header & Footer" component={PublicChromePieces} layout={{ x: 0, y: 2080, width: 1440, height: 1700 }} />
      <Storyboard id="WordmarkVariants" name="HOMA Wordmark — Logo Component" component={WordmarkVariants} layout={{ x: 1490, y: 2080, width: 760, height: 850 }} />
      <Storyboard id="AppShellDebt" name="App Shell — Design System Debt" component={AppShellDebt} layout={{ x: 4010, y: 1030, width: 1100, height: 620 }} />
    </Canvas>
  );
}

defineAsset(HomeNavigation, {
  libraries: ["Design System"],
  usageInstructions: "Responsive editorial homepage navigation with an interactive menu. Use on the public landing page; use Header for the authenticated SPA chrome when its app providers are available.",
  variants: {
    Default: { render: () => <AppShellProviders><HomeNavigation /></AppShellProviders> },
  },
});

defineAsset(PublicChromeHeader, {
  libraries: ["Design System"],
  usageInstructions: "Guest-safe shared header for public documents. Its static menu links remain available without mounting authenticated controllers.",
  variants: {
    Default: { render: () => <AppShellProviders><PublicChromeHeader /></AppShellProviders> },
  },
});

defineAsset(Footer, {
  libraries: ["Design System"],
  usageInstructions: "Shared footer for routed public and app pages. Render inside the app router and active i18n provider.",
  variants: {
    Default: { render: () => <AppShellProviders><Footer /></AppShellProviders> },
  },
});

defineAsset(SSRFooter, {
  libraries: ["Design System"],
  usageInstructions: "Server-compatible footer used by the crawlable public shell. Render inside the app router and active i18n provider.",
  variants: {
    Default: { render: () => <AppShellProviders><SSRFooter /></AppShellProviders> },
  },
});

defineAsset(Logo, {
  libraries: ["Design System"],
  usageInstructions: "Standalone HOMA wordmark used by HomaLoader. The public homepage and site header render their own wordmark markup.",
  variants: {
    Black: { props: { color: "black", size: "medium" } },
    White: { render: () => <div className="rounded-xl bg-surface-inverse p-8"><Logo color="white" /></div> },
    Primary: { props: { color: "primary", size: "medium" } },
    Large: { props: { color: "black", size: "large" } },
  },
});

defineAsset(Sidebar, {
  libraries: ["Design System"],
  usageInstructions: "Generic collapsible sidebar primitive. No production page currently uses this primitive; the examples show its API only, not the HOMA app shell.",
  variants: {
    Expanded: { render: () => <SidebarExpanded /> },
    Collapsed: { render: () => <SidebarCollapsed /> },
  },
});
