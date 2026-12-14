import { FAQPage } from "../../../../src/pages/FAQ/Page";
import { AppShellProviders } from "./AppShellProviders";

export function PublicFaqDesktop() {
  return <AppShellProviders><FAQPage staticDocument /></AppShellProviders>;
}

export function PublicFaqMobile() {
  return <AppShellProviders><FAQPage staticDocument /></AppShellProviders>;
}
