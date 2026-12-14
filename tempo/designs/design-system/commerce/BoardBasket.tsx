import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { BasketLine } from "../../../../src/components/basket/BasketLine";
import { Button } from "../../../../src/components/ui/button";
import type { BasketItem } from "../../../../src/types/basket";
import { previewBasketItem } from "./fixtures";
import { Note, Page, Panel, Sample } from "./Chrome";
import { createPublicI18n } from "../../../../src/seo/i18n";

const previewI18n = createPublicI18n();

export function BoardBasket() {
  const [item, setItem] = useState(previewBasketItem);
  const updateQuantity = (id: BasketItem["id"], quantity: number) => {
    setItem((current) => current.id === id
      ? { ...current, quantity, line_total_rial: quantity * current.snapshot_price_rial }
      : current);
  };

  const markUnavailable = () => setItem((current) => ({ ...current, status: "unavailable", price_changed: false }));
  const acceptPrice = (id: BasketItem["id"]) => setItem((current) => current.id === id && current.current_price_rial !== null
    ? { ...current, status: "available", price_changed: false, snapshot_price_rial: current.current_price_rial,
      line_total_rial: current.quantity * current.current_price_rial }
    : current);

  return (
    <Page
      title="ردیف‌ها و سبد"
      description="BasketLine دو تراکم دارد و تغییر قیمت و ناموجودی را کنار کنترل تعداد نشان می‌دهد. callbackها فقط fixture محلی را به‌روز می‌کنند."
    >
      <I18nextProvider i18n={previewI18n}>
        <Panel>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setItem(previewBasketItem)}>قیمت تغییرکرده</Button>
            <Button type="button" variant="outline" onClick={markUnavailable}>ناموجود</Button>
            <Button type="button" variant="outline" onClick={() => setItem({ ...previewBasketItem, status: "available", price_changed: false })}>موجود</Button>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Sample title="BasketLine · جمع‌وجور">
              <BasketLine item={item} updateQuantity={updateQuantity} removeItem={() => setItem(previewBasketItem)} acceptPrice={acceptPrice} />
            </Sample>
            <Sample title="BasketLine · roomy">
              <BasketLine item={item} roomy updateQuantity={updateQuantity} removeItem={() => setItem(previewBasketItem)} acceptPrice={acceptPrice} />
            </Sample>
          </div>
        </Panel>
        <Note>BasketSheet، صفحهٔ Basket و AddToBasketButton به BasketContext وابسته‌اند. Provider واقعی هنگام mount سبد را از API می‌خواند و افزودن کالا هم mutation دارد؛ بدون seam تزریق fixture در این pass اجرا نشدند.</Note>
      </I18nextProvider>
    </Page>
  );
}
