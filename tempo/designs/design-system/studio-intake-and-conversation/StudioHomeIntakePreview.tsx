import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { I18nextProvider } from "react-i18next";
import { StudioHomeIntake } from "../../../../src/pages/RoomRedesign/intake/StudioHomeIntake";
import { createPublicI18n } from "../../../../src/seo/i18n";

const i18n = createPublicI18n();

export function StudioHomeIntakePreview() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <I18nextProvider i18n={i18n}>
      <MemoryRouter initialEntries={["/studio"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div lang="fa" dir="rtl" data-studio-intake-preview>
          <StudioHomeIntake
            header={null}
            requiresSignIn
            onStartAnalysis={() => setSubmitted(true)}
            onEditSubmission={() => setSubmitted(false)}
          />
          {submitted && (
            <p className="p-4 text-sm text-content-primary" role="status">درخواست برای ورود آماده است. این پیش‌نمایش فقط روی همین دستگاه اجرا می‌شود.</p>
          )}
        </div>
      </MemoryRouter>
    </I18nextProvider>
  );
}
