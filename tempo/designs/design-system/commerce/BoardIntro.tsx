import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { BasketLine } from "../../../../src/components/basket/BasketLine";
import { Button } from "../../../../src/components/ui/button";
import { ProductChip } from "../../../../src/components/ProductChip";
import { createPublicI18n } from "../../../../src/seo/i18n";
import type { BasketItem } from "../../../../src/types/basket";
import { cabinProduct, previewBasketItem } from "./fixtures";
import { Note, Page, Panel, Sample } from "./Chrome";

const previewI18n = createPublicI18n();

export function BoardIntro() {
  const [compact, setCompact] = useState(true);
  const [item, setItem] = useState(previewBasketItem);

  const updateQuantity = (id: BasketItem["id"], quantity: number) => {
    setItem((current) => current.id === id
      ? { ...current, quantity, line_total_rial: quantity * current.snapshot_price_rial }
      : current);
  };

  return (
    <Page
      title="خرید و سبد"
      description="مرجع خرید از پیشنهاد محصول تا ردیف قابل‌ویرایش سبد. این نمونه از داده‌های محلی استفاده می‌کند و هیچ درخواست خرید یا API نمی‌فرستد."
    >
      <I18nextProvider i18n={previewI18n}>
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel>
            <Sample title="ProductChip · فشرده / جزئیات">
              <Button type="button" variant="outline" onClick={() => setCompact((value) => !value)}>
                {compact ? "نمایش جزئیات" : "نمای فشرده"}
              </Button>
              <ProductChip product={cabinProduct} compact={compact} onShowDetails={() => setCompact((value) => !value)} />
            </Sample>
          </Panel>
          <Panel>
            <Sample title="BasketLine · تغییر قیمت">
              <BasketLine
                item={item}
                updateQuantity={updateQuantity}
                removeItem={() => setItem(previewBasketItem)}
                acceptPrice={(id) => setItem((current) => current.id === id && current.current_price_rial !== null
                  ? { ...current, status: "available", price_changed: false, snapshot_price_rial: current.current_price_rial,
                    line_total_rial: current.quantity * current.current_price_rial }
                  : current)}
              />
              <Button type="button" variant="outline" onClick={() => setItem(previewBasketItem)}>بازنشانی نمونه</Button>
            </Sample>
          </Panel>
        </div>
        <Note>BasketLine از fixture موجود در src/design-preview.tsx می‌آید؛ تغییر تعداد و تأیید قیمت در همین storyboard محلی می‌ماند.</Note>
      </I18nextProvider>
    </Page>
  );
}
