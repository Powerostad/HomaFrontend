import { SeoProductLandingPage } from "../../../../src/pages/ProductLanding/PublicPage";
import { AppShellProviders } from "./AppShellProviders";

export function GuestHomeDesktop() {
  return <AppShellProviders><SeoProductLandingPage /></AppShellProviders>;
}

export function GuestHomeMobile() {
  return <AppShellProviders><SeoProductLandingPage /></AppShellProviders>;
}
