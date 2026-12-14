import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";

const previewI18n = createPublicI18n();

/** Supplies the real public route and translation contexts required by production pages. */
export function AppShellProviders({ children }: { children: ReactNode }) {
  return (
    <I18nextProvider i18n={previewI18n}>
      <BrowserRouter>{children}</BrowserRouter>
    </I18nextProvider>
  );
}
