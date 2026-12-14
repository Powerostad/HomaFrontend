/** The canvas for this component is at tempo/designs/design-system/commerce/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */
import { useSiteTranslation } from '@/i18n/siteCopy';
/**
 * CheckoutConfirmModal — final step of basket checkout.
 *
 * Opening merchant links and confirming the whole-basket handoff are separate.
 * Individual tracking URLs remain available even if a popup is blocked.
 */
import { ExternalLink, Store } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CheckoutLine, CheckoutResult } from '../../types/basket';
import { trackEvent } from '../../utils/analytics';
import { apiConfig } from '../../utils/apiClient';
import { formatPriceFromRial, toLocalizedDigits } from '../../utils/formatters';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

interface CheckoutConfirmModalProps {
  result: CheckoutResult;
  isCurrent: () => boolean;
  busy: boolean;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
  onConfirmHandoff?: () => void;
}

function resolveTrackingUrl(line: CheckoutLine): string {
  // Rebuild the tracking URL from the frontend's API base — mirrors BuyButton,
  // which does this because the backend's BACKEND_BASE_URL can be misconfigured.
  return `${apiConfig.baseURL}/tracking/go/${line.click_event_id}/`;
}

export function CheckoutConfirmModal({
  result,
  isCurrent,
  busy,
  onClose,
  onCloseAutoFocus,
  onConfirmHandoff,
}: CheckoutConfirmModalProps) {
  const { siteText, siteValue } = useSiteTranslation();
  const { t } = useTranslation();
  const [attempted, setAttempted] = useState(false);
  const trackedRef = useRef<Set<string>>(new Set());

  const trackClickThrough = (basketItemId: string | undefined) => {
    if (!basketItemId || trackedRef.current.has(basketItemId)) return;
    trackedRef.current.add(basketItemId);
    trackEvent('basket_item_clicked_through', { basket_item_id: basketItemId });
  };

  const handleOpenAll = () => {
    if (!isCurrent()) return;
    for (const { items } of result.shops) {
      for (const line of items) {
        if (!isCurrent()) return;
        try {
          window.open(resolveTrackingUrl(line), '_blank', 'noopener');
        } catch {
          // Individual links remain usable if a popup could not be opened.
        }
      }
    }
    setAttempted(true);
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md" onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle>{t('basket.checkoutTitle', 'تکمیل خرید')}</DialogTitle>
          <DialogDescription>
            {t('basket.multiShopNotice', {
              defaultValue: siteText("شما به {{v0}} فروشگاه هدایت می‌شوید", { v0: toLocalizedDigits(result.total_shops) }),
              shops: toLocalizedDigits(result.total_shops),
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[50vh] overflow-y-auto space-y-4 py-2">
          {siteValue(result.shops.map((shop) => (
            <div key={shop.shop_id} className="space-y-2">
              <div className="flex items-center gap-2 text-content-secondary text-sm">
                <Store size={14} />
                <span>{siteValue(shop.shop_name)}</span>
              </div>
              {siteValue(shop.items.map((line) => (
                <a
                  key={line.basket_item_id}
                  href={resolveTrackingUrl(line)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => {
                    if (isCurrent()) trackClickThrough(line.basket_item_id);
                    else event.preventDefault();
                  }}
                  className="flex items-center justify-between gap-3 rounded-md border border-subtle p-3 hover:border-default transition-colors"
                >
                  <span className="text-sm text-content-primary line-clamp-1">
                    {siteValue(line.product_name)}
                  </span>
                  <span className="flex items-center gap-2 shrink-0 text-xs text-content-muted">
                    {siteValue(formatPriceFromRial(line.snapshot_price_rial))}
                    <ExternalLink size={14} />
                  </span>
                </a>
              )))}
            </div>
          )))}
        </div>

        <p className="text-xs text-content-muted">
          {t(
            'basket.popupWarning',
            'اگر صفحه‌ای باز نشد، روی هر مورد بالا کلیک کنید.'
          )}
        </p>

        <div className="flex flex-wrap gap-2">
          <Button className="flex-1" onClick={handleOpenAll}>
            {siteValue(attempted
              ? t('basket.openAgain', 'باز کردن دوباره')
              : t('basket.openAllShops', 'رفتن به فروشگاه‌ها'))}
          </Button>
          {onConfirmHandoff && (
            <Button variant="outline" className="aria-disabled:opacity-50" onClick={onConfirmHandoff} aria-disabled={busy}>
              {t('basket.clearAll', 'خالی کردن سبد')}
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            {t('common.close', 'بستن')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default CheckoutConfirmModal;
