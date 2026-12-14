import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import { BilingualSwitch } from "../../../../src/components/BilingualSwitch";
import { ContextBar } from "../../../../src/components/ContextBar";
import { LanguageSwitcher } from "../../../../src/components/LanguageSwitcher";
import { SSRContextBar } from "../../../../src/components/seo/SSRContextBar";
import { createPublicI18n } from "../../../../src/seo/i18n";

const previewI18n = createPublicI18n();
const englishPreviewI18n = createPublicI18n();
void englishPreviewI18n.changeLanguage("en");

const uploadTrail = [
  { label: "خانه", href: "/" },
  { label: "کاوش", href: "/explore" },
  { label: "آپلود تصویر فضا" },
];

export function ContextBarAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <MemoryRouter initialEntries={["/"]}>
        <ContextBar items={uploadTrail} />
      </MemoryRouter>
    </I18nextProvider>
  );
}

export function SSRContextBarAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <MemoryRouter initialEntries={["/"]}>
        <SSRContextBar items={uploadTrail} />
      </MemoryRouter>
    </I18nextProvider>
  );
}

export function LanguageSwitcherAssetPreview({ variant = "default" }: { variant?: "default" | "compact" | "full" }) {
  return (
    <I18nextProvider i18n={previewI18n}>
      <LanguageSwitcher variant={variant} />
    </I18nextProvider>
  );
}

export function BilingualSwitchAssetPreview({ english = false }: { english?: boolean }) {
  return (
    <I18nextProvider i18n={english ? englishPreviewI18n : previewI18n}>
      <BilingualSwitch />
    </I18nextProvider>
  );
}
