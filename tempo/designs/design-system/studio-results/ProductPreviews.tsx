import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import type { Product } from "../../../../src/pages/Studio/components/ProductDetailSheet";
import { studioV2Fixture } from "../../../../src/pages/Studio/dev/studioV2Fixture";
import { ProductDetailSheet } from "../../../../src/pages/Studio/components/ProductDetailSheet";
import { ProductRefinement } from "../../../../src/pages/Studio/result/ProductRefinement";
import { StudioProductSheet } from "../../../../src/pages/Studio/result/StudioProductSheet";
import { StudioProductCard } from "../../../../src/pages/RoomRedesign/components/StudioProductCard";
import { StudioProductCollection } from "../../../../src/pages/RoomRedesign/components/StudioProductCollection";
import "../../../../src/pages/RoomRedesign/studio-conversation.css";
import "../../../../src/pages/Studio/result/studio-result.css";
import "../../../../src/pages/Studio/result/studio-product-layout.css";

const previewI18n = createPublicI18n();
const item = studioV2Fixture.purchases[0];
const product = item.product!;
const alternative = item.alternatives[0]!;

function Provider({ children }: { children: ReactNode }) {
  return <I18nextProvider i18n={previewI18n}><div lang="fa" dir="rtl">{children}</div></I18nextProvider>;
}

function detailProduct(source: typeof product): Product {
  return {
    id: `${source.product_id}`,
    name: source.name,
    price: source.price_rial || 0,
    priceUnknown: source.price_rial == null,
    image: source.image_url || "",
    category: source.category_fa || item.category,
    description: source.description,
    ...("candidate" in source && source.candidate ? {
      variantId: source.candidate.variant_id,
      variantLabel: source.candidate.variant_label,
      dimensionsCm: source.candidate.dimensions_cm,
      purchaseStatus: source.candidate.purchase_status,
      orderQuote: source.candidate.order_quote,
    } : {}),
  };
}

const detail = detailProduct(product);
const detailAlternative = detailProduct(alternative);

export function StudioProductCollectionAssetPreview() {
  return <Provider><StudioProductCollection items={studioV2Fixture.purchases} busy={false} onPreview={() => {}} /></Provider>;
}

export function StudioProductCardAssetPreview() {
  return <Provider><div className="w-[720px]"><StudioProductCard product={product} busy={false} onPreview={() => {}} /></div></Provider>;
}

export function StudioProductSheetAssetPreview() {
  return <Provider><div className="relative min-h-[620px] w-[760px]"><StudioProductSheet sessionId="local-ui-preview" product={detail} isOpen
    onClose={() => {}} isAlternative={false} onMakePrimary={() => {}} isInBasket={false} onToggleBasket={() => {}} preview /></div></Provider>;
}

export function ProductDetailSheetAssetPreview() {
  return <Provider><ProductDetailSheet product={detail} isOpen onClose={() => {}} onReplace={() => {}}
    alternatives={[detailAlternative]} onToggleBasket={() => {}} isInBasket={false} onSelectProduct={() => {}} onPreview={() => {}} /></Provider>;
}

export function ProductRefinementAssetPreview() {
  return <Provider><div className="w-[620px]"><ProductRefinement product={detail} busy={false} onSubmit={async () => true} /></div></Provider>;
}
