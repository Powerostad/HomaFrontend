import type { BasketItem, CheckoutResult } from "../../../../src/types/basket";
import type { Product } from "../../../../src/types/product";
import { cabinRug } from "../../../../src/pages/ProductLanding/components/cabinSample";

export const cabinProduct: Product = {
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

export const previewBasketItem: BasketItem = {
  id: "preview",
  product_id: 1,
  product_unique_link: "preview",
  product_name: "صندلی بلوط HOMA 01",
  product_image_url: "",
  variant_id: null,
  variant_label: "بلوط روشن",
  shop_id: 1,
  shop_name: "",
  quantity: 1,
  status: "price_changed",
  snapshot_price_rial: 12000000,
  current_price_rial: 13000000,
  price_changed: true,
  line_total_rial: 12000000,
  source_context: "explore",
  processed_image_id: null,
  redesign_session_id: null,
  session_item_id: null,
  gallery_submission_id: null,
  added_at: "",
  updated_at: "",
};

export const reviewResult: CheckoutResult = {
  shops: [],
  total_items: 0,
  total_shops: 0,
  requires_review: true,
  changes: [{
    basket_item_id: "one",
    product_name: "Test chair",
    change_type: "price",
    old_price_rial: 100,
    new_price_rial: 150,
  }],
};

export const checkoutResult: CheckoutResult = {
  shops: [{
    shop_id: 7,
    shop_name: "Shop",
    items: [{
      basket_item_id: "one",
      click_event_id: "event-one",
      tracking_url: "",
      product_name: "Test chair",
      snapshot_price_rial: 150,
      quantity: 1,
    }],
  }],
  total_items: 1,
  total_shops: 1,
  requires_review: false,
  changes: [],
};
