import { useSiteTranslation } from '@/i18n/siteCopy';
/**
 * BasketPage — full-page view of the unified basket at /basket.
 *
 * Deep-linkable companion to the BasketSheet. Same data, roomier layout.
 */
import {
  ShoppingBag,
  Store,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { BasketLine } from '../../components/basket/BasketLine';
import { useBasketCheckout } from '../../components/basket/useBasketCheckout';
import { Footer } from '../../components/Footer';
import { Header } from '../../components/Header';
import { Button } from '../../components/ui/button';
import { LoadingAnnouncement, Spinner } from '../../components/ui/loading';
import { useBasket } from '../../context/AppProviders';
import { formatPriceFromRial, toLocalizedDigits } from '../../utils/formatters';

export function BasketPage() {
  const { siteValue, siteDirection } = useSiteTranslation();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    basket,
    isLoading,
    itemCount,
    totalRial,
    updateQuantity,
    removeItem,
    acceptPrice,
    clear,
  } = useBasket();
  const { start, busy, dialogs, fallbackFocus } = useBasketCheckout();

  const isEmpty = itemCount === 0;

  return (
    <div className="min-h-screen bg-surface-page" dir={siteDirection()}>
      <Header />

      <main className="mx-auto px-6 md:px-12 py-8" style={{ maxWidth: 'var(--max-width-content)' }}>
        <div className="flex items-center justify-between mb-6">
          <h1 ref={fallbackFocus} tabIndex={-1} className="text-xl font-semibold text-content-primary flex items-center gap-2">
            <ShoppingBag size={22} strokeWidth={1.5} />
            {t('basket.title', 'سبد خرید')}
            {siteValue(!isEmpty && (
              <span className="text-content-muted font-normal text-base">
                ({siteValue(toLocalizedDigits(itemCount))})
              </span>
            ))}
          </h1>
          {siteValue(!isEmpty && (
            <button
              type="button"
              onClick={() => clear()}
              className="text-sm text-content-muted hover:text-brand-primary"
            >
              {t('basket.clearAll', 'خالی کردن سبد')}
            </button>
          ))}
        </div>

        <LoadingAnnouncement>{(isLoading || busy) && t('common.loading')}</LoadingAnnouncement>
        {siteValue(isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-6 w-6 text-content-muted" />
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
            <ShoppingBag size={48} className="text-content-muted" strokeWidth={1} />
            <p className="text-content-secondary">
              {t('basket.empty', 'سبد خرید شما خالی است')}
            </p>
            <Button variant="outline" onClick={() => navigate('/explore')}>
              {t('basket.browseProducts', 'مشاهده محصولات')}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* items */}
            <div className="lg:col-span-2 space-y-4">
              {siteValue(basket.shop_groups.map((group) => (
                <div
                  key={group.shop_id}
                  className="rounded-lg border border-subtle bg-surface-default p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-sm text-content-secondary">
                      <Store size={15} />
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
                      <BasketLine key={item.id} item={item} roomy {...{ updateQuantity, removeItem, acceptPrice }} />
                    )))}
                  </div>
                </div>
              )))}
            </div>

            {/* summary */}
            <div className="lg:col-span-1">
              <div className="rounded-lg border border-subtle bg-surface-default p-5 sticky top-24 space-y-4">
                <h2 className="text-sm font-medium text-content-primary">
                  {t('basket.summary', 'خلاصه سبد خرید')}
                </h2>
                <div className="flex justify-between text-sm text-content-secondary">
                  <span>{t('basket.itemsCount', 'تعداد اقلام')}</span>
                  <span>{siteValue(toLocalizedDigits(itemCount))}</span>
                </div>
                <div className="flex justify-between border-t border-subtle pt-3">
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
                  {siteValue(busy && <Spinner className="h-4 w-4" />)}
                  {t('basket.checkout', 'تکمیل خرید')}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </main>

      <Footer />

      {dialogs}
    </div>
  );
}

export default BasketPage;
