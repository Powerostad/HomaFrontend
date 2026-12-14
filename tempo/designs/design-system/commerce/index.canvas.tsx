import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { ProductChip } from "../../../../src/components/ProductChip";
import { GalleryProductCard } from "../../../../src/components/store/GalleryProductCard";
import { BasketLine } from "../../../../src/components/basket/BasketLine";
import { CheckoutReviewModal } from "../../../../src/components/basket/CheckoutReviewModal";
import { CheckoutConfirmModal } from "../../../../src/components/basket/CheckoutConfirmModal";
import { BoardIntro } from "./BoardIntro";
import { BoardTiles } from "./BoardTiles";
import { BoardBasket } from "./BoardBasket";
import { BoardCheckoutConfirm, BoardCheckoutReview } from "./BoardCheckout";
import { BoardDebt } from "./BoardDebt";
import {
  BasketLineCompactAsset,
  BasketLineRoomyAsset,
  CheckoutConfirmModalAsset,
  CheckoutReviewModalAsset,
  CompactProductChipAsset,
  DetailedProductChipAsset,
  GalleryProductCardAsset,
} from "./AssetPreviews";

export default function DesignSystemCanvas() {
  return (
    <Canvas name="Commerce">
      <Storyboard id="CommerceIntro" name="خرید و سبد" component={BoardIntro} layout={{ x: 0, y: 0, width: 1000, height: 900 }} />
      <Storyboard id="CommerceTiles" name="کاشی‌های محصول" component={BoardTiles} layout={{ x: 1050, y: 0, width: 1150, height: 980 }} />
      <Storyboard id="CommerceBasket" name="ردیف‌ها و سبد" component={BoardBasket} layout={{ x: 2250, y: 0, width: 1050, height: 920 }} />
      <Storyboard id="CommerceCheckoutReview" name="بازبینی تغییرات" component={BoardCheckoutReview} layout={{ x: 3350, y: 0, width: 1000, height: 850 }} />
      <Storyboard id="CommerceCheckoutConfirm" name="پیوند فروشگاه‌ها" component={BoardCheckoutConfirm} layout={{ x: 4400, y: 0, width: 1050, height: 900 }} />
      <Storyboard id="CommerceDebt" name="Design System Debt" component={BoardDebt} layout={{ x: 5500, y: 0, width: 1150, height: 900 }} />
    </Canvas>
  );
}

defineAsset(ProductChip, {
  libraries: ["Design System"],
  usageInstructions: "Use the compact mode for a product mention and the full mode when seller and selected-variant details belong beside the image. Keep the product data and detail action at the call site.",
  variants: {
    Compact: { render: () => <CompactProductChipAsset /> },
    Details: { render: () => <DetailedProductChipAsset /> },
  },
});

defineAsset(GalleryProductCard, {
  libraries: ["Design System"],
  usageInstructions: "Editorial square-corner product tile used by store discovery. Provide a real Product from its call site; the current shared component assumes a price when none is supplied, as documented on Design System Debt.",
  variants: {
    EditorialTile: { render: () => <GalleryProductCardAsset /> },
  },
});

defineAsset(BasketLine, {
  libraries: ["Design System"],
  usageInstructions: "Use one basket row inside a shop group. The caller owns quantity updates, removal, price acceptance, unavailable state and grouping.",
  variants: {
    PriceChanged: { render: () => <BasketLineCompactAsset /> },
    Roomy: { render: () => <BasketLineRoomyAsset /> },
  },
});

defineAsset(CheckoutReviewModal, {
  libraries: ["Design System"],
  usageInstructions: "Ask the customer to confirm source-site price or availability changes before checkout. Keep checkout scope and server revalidation in the calling flow.",
  variants: {
    PriceChanged: { render: () => <CheckoutReviewModalAsset /> },
  },
});

defineAsset(CheckoutConfirmModal, {
  libraries: ["Design System"],
  usageInstructions: "Show the generated merchant links after checkout. The caller must fence stale results and own any clear-basket handoff; links here are illustrative only.",
  variants: {
    ShopLinks: { render: () => <CheckoutConfirmModalAsset /> },
  },
});

// BuyButton POSTs a tracking request on mount, ProductSocialGallery GETs its
// feed on mount, AddToBasketButton and BasketSheet require a live BasketContext,
// and TrustSeal loads a remote image. They are documented as safe-render
// exceptions in the corresponding storyboard notes and have no insertable asset.
