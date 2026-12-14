import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { ResultCard } from "../../../../src/components/account/ResultCard";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Gallery } from "./Chrome";

const previewI18n = createPublicI18n();

export function Account() {
  const [pinned, setPinned] = useState(true);
  const [visible, setVisible] = useState(true);

  return (
    <Gallery title="حساب و گالری" description="کارت طرح ذخیره‌شده با وضعیت سنجاق و منوی اقدامات.">
      <I18nextProvider i18n={previewI18n}>
        <div className="w-36">
          {visible && <ResultCard
            result={{
              id: "cabin",
              type: "studio",
              coverImage: "/images/home-hero/cabin-after.webp",
              productName: "طراحی اتاق خواب",
              storeName: "هما",
              timestamp: "نمونهٔ گالری",
              isPinned: pinned,
            }}
            isDeleting={false}
            onDelete={() => setVisible(false)}
            onShare={() => undefined}
            onTogglePin={() => setPinned(!pinned)}
            onClick={() => undefined}
          />}
        </div>
      </I18nextProvider>
    </Gallery>
  );
}
