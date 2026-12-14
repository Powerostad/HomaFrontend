import { useLayoutEffect, useRef } from "react";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { ResultCard } from "../../../../src/components/account/ResultCard";

const previewI18n = createPublicI18n();
const studioResult = {
  id: "cabin",
  type: "studio" as const,
  coverImage: "/images/home-hero/cabin-after.webp",
  productName: "طراحی اتاق خواب",
  storeName: "هما",
  timestamp: "نمونهٔ گالری",
};

const noAction = () => undefined;
const noItemAction = (_id: string) => undefined;
const noShareAction = (_trigger: HTMLButtonElement | null) => undefined;

function ResultCardPreview({ isPinned }: { isPinned: boolean }) {
  return (
    <I18nextProvider i18n={previewI18n}>
      <div lang="fa" dir="rtl" className="w-[280px]">
        <ResultCard
          result={{ ...studioResult, isPinned }}
          isDeleting={false}
          onDelete={noAction}
          onShare={noShareAction}
          onTogglePin={noItemAction}
          onClick={noItemAction}
        />
      </div>
    </I18nextProvider>
  );
}

export function ResultCardPinnedAssetPreview() {
  return <ResultCardPreview isPinned />;
}

export function ResultCardUnpinnedAssetPreview() {
  return <ResultCardPreview isPinned={false} />;
}

export function ResultCardMenuOpenPreview() {
  const cardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = cardRef.current;
    root?.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')?.click();
    root?.setAttribute("inert", "");
  }, []);

  return (
    <I18nextProvider i18n={previewI18n}>
      <div ref={cardRef} lang="fa" dir="rtl" className="w-[280px]">
        <ResultCard
          result={{ ...studioResult, isPinned: true }}
          isDeleting={false}
          onDelete={noAction}
          onShare={noShareAction}
          onTogglePin={noItemAction}
          onClick={noItemAction}
        />
      </div>
    </I18nextProvider>
  );
}
