import { I18nextProvider } from "react-i18next";
import { BasketLine } from "../../../../src/components/basket/BasketLine";
import { CheckoutConfirmModal } from "../../../../src/components/basket/CheckoutConfirmModal";
import { CheckoutReviewModal } from "../../../../src/components/basket/CheckoutReviewModal";
import { GalleryProductCard } from "../../../../src/components/store/GalleryProductCard";
import { ProductChip } from "../../../../src/components/ProductChip";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { cabinProduct, checkoutResult, previewBasketItem, reviewResult } from "./fixtures";

const previewI18n = createPublicI18n();

export function CompactProductChipAsset() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <ProductChip product={cabinProduct} compact onShowDetails={() => {}} />
    </I18nextProvider>
  );
}

export function DetailedProductChipAsset() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <ProductChip product={cabinProduct} onShowDetails={() => {}} />
    </I18nextProvider>
  );
}

export function GalleryProductCardAsset() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <GalleryProductCard product={cabinProduct} />
    </I18nextProvider>
  );
}

export function BasketLineCompactAsset() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <BasketLine item={previewBasketItem} updateQuantity={() => {}} removeItem={() => {}} acceptPrice={() => {}} />
    </I18nextProvider>
  );
}

export function BasketLineRoomyAsset() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <BasketLine item={previewBasketItem} roomy updateQuantity={() => {}} removeItem={() => {}} acceptPrice={() => {}} />
    </I18nextProvider>
  );
}

export function CheckoutReviewModalAsset() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <CheckoutReviewModal
        changes={reviewResult.changes}
        open
        onClose={() => {}}
        onCloseAutoFocus={() => {}}
        onConfirm={() => {}}
      />
    </I18nextProvider>
  );
}

export function CheckoutConfirmModalAsset() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <CheckoutConfirmModal
        result={checkoutResult}
        isCurrent={() => false}
        busy={false}
        onClose={() => {}}
        onCloseAutoFocus={() => {}}
      />
    </I18nextProvider>
  );
}
