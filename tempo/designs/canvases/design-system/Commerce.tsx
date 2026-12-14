import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { ProductChip } from "../../../../src/components/ProductChip";
import { cabinRug } from "../../../../src/pages/ProductLanding/components/cabinSample";
import { createPublicI18n } from "../../../../src/seo/i18n";
import type { Product } from "../../../../src/types/product";
import { Gallery } from "./Chrome";

const previewI18n = createPublicI18n();
const rug: Product = {
  id: "cabin-rug",
  name: cabinRug.name,
  thumbnail: cabinRug.image,
  images: [cabinRug.image],
  category: "فرش",
  currency: "تومان",
  seller: { name: cabinRug.seller, verified: false },
  selectedVariant: { size: cabinRug.sizeCm },
  status: "active",
};

export function Commerce() {
  const [expanded, setExpanded] = useState(false);

  return (
    <Gallery title="خرید و محصولات" description="نمای فشرده و کامل محصول برای مرور پیشنهادهای خرید.">
      <I18nextProvider i18n={previewI18n}>
        <ProductChip product={rug} compact={!expanded} onShowDetails={() => setExpanded(!expanded)} />
      </I18nextProvider>
    </Gallery>
  );
}
