import { siteText } from '@/i18n/siteCopy';
/**
 * Basket Service — سرویس سبد خرید
 *
 * Thin wrapper over the /api/basket/* endpoints. The apiClient automatically
 * attaches the JWT (when present) and the X-Homa-Session header, so anonymous
 * and authenticated baskets are both handled transparently.
 */

import type {
  AddToBasketInput,
  Basket,
  CheckoutResult,
} from '@/types/basket';
import { apiDelete, apiGet, apiPatch, apiPost, type AuthSessionId } from '@/utils/apiClient';

interface ServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/** GET /api/basket/ — fetch the current basket. */
export async function fetchBasket(authSessionId: AuthSessionId): Promise<ServiceResult<Basket>> {
  const res = await apiGet<Basket>('/basket/', undefined, { authSessionId });
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در دریافت سبد خرید") };
}

/** POST /api/basket/items/ — add an item. */
export async function addItem(
  input: AddToBasketInput,
  authSessionId: AuthSessionId
): Promise<ServiceResult<Basket>> {
  const res = await apiPost<Basket>('/basket/items/', {
    product_unique_link: input.product_unique_link,
    variant_id: input.variant_id ?? null,
    quantity: input.quantity ?? 1,
    source_context: input.source_context,
    processed_image_id: input.processed_image_id ?? null,
    redesign_session_id: input.redesign_session_id ?? null,
    session_item_id: input.session_item_id ?? null,
    gallery_submission_id: input.gallery_submission_id ?? null,
  }, { authSessionId });
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در افزودن به سبد خرید") };
}

/** PATCH /api/basket/items/{id}/ — update quantity. */
export async function updateQuantity(
  itemId: string,
  quantity: number,
  authSessionId: AuthSessionId
): Promise<ServiceResult<Basket>> {
  const res = await apiPatch<Basket>(`/basket/items/${itemId}/`, { quantity }, { authSessionId });
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در به‌روزرسانی سبد خرید") };
}

/** PATCH /api/basket/items/{id}/accept_price/ — accept a changed price. */
export async function acceptPrice(
  itemId: string,
  authSessionId: AuthSessionId
): Promise<ServiceResult<Basket>> {
  const res = await apiPatch<Basket>(
    `/basket/items/${itemId}/accept_price/`,
    {},
    { authSessionId }
  );
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در تأیید قیمت") };
}

/** DELETE /api/basket/items/{id}/ — remove an item. */
export async function removeItem(
  itemId: string,
  authSessionId: AuthSessionId
): Promise<ServiceResult<Basket>> {
  const res = await apiDelete<Basket>(`/basket/items/${itemId}/`, { authSessionId });
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در حذف آیتم") };
}

/** DELETE /api/basket/clear/ — empty the basket. */
export async function clearBasket(authSessionId: AuthSessionId): Promise<ServiceResult<Basket>> {
  const res = await apiDelete<Basket>('/basket/clear/', { authSessionId });
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در خالی کردن سبد خرید") };
}

/** POST /api/basket/merge/ — merge the anonymous basket after login. */
export async function mergeAnonymousBasket(
  sessionId: string,
  authSessionId: AuthSessionId
): Promise<ServiceResult<Basket>> {
  const res = await apiPost<Basket>('/basket/merge/', { session_id: sessionId }, { authSessionId });
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در ادغام سبد خرید") };
}

/** POST /api/basket/checkout/ — build per-item tracking URLs grouped by shop. */
export async function checkout(
  authSessionId: AuthSessionId,
  itemIds?: string[],
  shopId?: number,
  acceptChanges = false
): Promise<ServiceResult<CheckoutResult>> {
  const body: Record<string, unknown> = {};
  if (itemIds && itemIds.length) body.item_ids = itemIds;
  if (shopId != null) body.shop_id = shopId;
  if (acceptChanges) body.accept_changes = true;
  const res = await apiPost<CheckoutResult>('/basket/checkout/', body, { authSessionId });
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در نهایی کردن خرید") };
}

/** POST /api/basket/checkout/confirm/ — mark the basket converted. */
export async function confirmCheckout(authSessionId: AuthSessionId): Promise<ServiceResult<Basket>> {
  const res = await apiPost<Basket>('/basket/checkout/confirm/', {}, { authSessionId });
  return res.success
    ? { success: true, data: res.data }
    : { success: false, error: res.error || siteText("خطا در تأیید خرید") };
}

export const basketService = {
  fetchBasket,
  addItem,
  updateQuantity,
  acceptPrice,
  removeItem,
  clearBasket,
  mergeAnonymousBasket,
  checkout,
  confirmCheckout,
};

export default basketService;
