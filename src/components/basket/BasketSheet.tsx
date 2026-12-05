import { useSiteTranslation } from '@/i18n/siteCopy';
/**
 * BasketSheet — the global slide-over basket.
 *
 * Rendered once at the app root (see Layout). Opens from the header bag icon
 * or programmatically via useBasket().openBasket(). Items are grouped by shop
 * because a basket routinely spans several vendors; checkout is available per
 * shop and for the whole basket.
 */
import {
  ShoppingBag,
  Store,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useBasket } from '../../context/AppProviders';
import { formatPriceFromRial, toLocalizedDigits } from '../../utils/formatters';
import { Button } from '../ui/button';
import { useOverlayFocusReturn } from '../ui/overlay';
import { LoadingAnnouncement, Spinner } from '../ui/loading';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '../ui/sheet';
import { BasketLine } from './BasketLine';
import { useBasketCheckout } from './useBasketCheckout';

export function BasketSheet() {
  const { siteValue, siteText } = useSiteTranslation();
  const { rememberOpener, restoreOpener } = useOverlayFocusReturn();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    basket,
    isOpen,
    isLoading,
    closeBasket,
    itemCount,
    totalRial,
    updateQuantity,
    removeItem,
    acceptPrice,
  } = useBasket();
  const { start, cancel, busy, dialogs, fallbackFocus } = useBasketCheckout();

  const isEmpty = itemCount === 0;
  const close = () => {
    cancel();
    closeBasket();
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={(o) => !o && close()}>
        <SheetContent
          side="left"
          className="w-full sm:max-w-md p-0"
          aria-describedby={undefined}
          onOpenAutoFocus={() => rememberOpener()}
          onCloseAutoFocus={restoreOpener}
        >
          <SheetHeader className="py-4 ps-5 pe-14 border-b border-subtle">
            <SheetTitle asChild className="flex items-center gap-2">
              <h2 ref={fallbackFocus} tabIndex={-1}>
                <ShoppingBag size={18} />
                {t('basket.title', 'سبد خرید')}
                {siteValue(!isEmpty && (
                  <span className="text-sm text-content-muted font-normal">
                    ({siteValue(toLocalizedDigits(itemCount))})
                  </span>
                ))}
              </h2>
            </SheetTitle>
          </SheetHeader>

          <LoadingAnnouncement>{(isLoading || busy) && t('common.loading')}</LoadingAnnouncement>
          {siteValue(isEmpty && isLoading ? (
            <div className="flex flex-1 items-center justify-center">
              <Spinner className="h-6 w-6 text-content-muted" />
            </div>
          ) : isEmpty ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
              <ShoppingBag size={40} className="text-content-muted" strokeWidth={1} />
              <p className="text-content-secondary">
                {t('basket.empty', 'سبد خرید شما خالی است')}
              </p>
              <a
                href="/#how-it-works"
                onClick={close}
                className="text-sm font-medium underline underline-offset-4"
              >
                {siteText('دیدن نمونه‌های خرید')}
              </a>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-5">
              {siteValue(basket.shop_groups.map((group) => (
                <div key={group.shop_id} className="py-3 border-b border-subtle last:border-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 text-sm text-content-secondary">
                      <Store size={14} />
                      <span>{siteValue(group.shop_name)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(event) => start(event.currentTarget, { shopId: group.shop_id })}
                      aria-disabled={busy}
                      className="text-xs text-brand-primary font-medium aria-disabled:opacity-50"
                    >
                      {t('basket.checkoutShop', 'خرید از این فروشگاه')}
                    </button>
                  </div>
                  <div className="divide-y divide-subtle">
                    {siteValue(group.items.map((item) => (
                      <BasketLine key={item.id} item={item} {...{ updateQuantity, removeItem, acceptPrice }} />
                    )))}
                  </div>
                  <div className="flex justify-between pt-2 text-xs text-content-muted">
                    <span>{t('basket.subtotal', 'جمع فروشگاه')}</span>
                    <span>{siteValue(formatPriceFromRial(group.subtotal_rial))}</span>
                  </div>
                </div>
              )))}
            </div>
          ))}

          {siteValue(!isEmpty && (
            <div className="border-t border-subtle px-5 py-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-content-secondary">
                  {t('basket.total', 'مجموع')}
                </span>
                <span className="text-lg font-semibold text-content-primary">
                  {siteValue(formatPriceFromRial(totalRial))}
                </span>
              </div>
              <Button
                type="button"
                className="w-full aria-disabled:opacity-50"
                aria-disabled={busy}
                onClick={(event) => start(event.currentTarget)}
              >
                {siteValue(busy ? (
                  <Spinner className="h-4 w-4" />
                ) : null)}
                {t('basket.checkout', 'تکمیل خرید')}
              </Button>
              <button
                type="button"
                onClick={() => {
                  close();
                  navigate('/basket');
                }}
                className="w-full text-center text-xs text-content-muted hover:text-content-secondary"
              >
                {t('basket.viewFullPage', 'مشاهده صفحه کامل سبد خرید')}
              </button>
            </div>
          ))}
        </SheetContent>
      </Sheet>

      {dialogs}
    </>
  );
}

export default BasketSheet;
