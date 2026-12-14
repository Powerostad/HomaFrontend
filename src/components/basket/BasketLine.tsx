/** The canvas for this component is at tempo/designs/design-system/commerce/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */
import { useSiteTranslation } from '@/i18n/siteCopy';
import type { BasketItem } from '@/types/basket';
import { formatPriceFromRial, toLocalizedDigits } from '@/utils/formatters';
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function BasketLine({
  item,
  roomy = false,
  updateQuantity,
  removeItem,
  acceptPrice,
}: {
  item: BasketItem;
  roomy?: boolean;
  updateQuantity: (id: BasketItem['id'], quantity: number) => void;
  removeItem: (id: BasketItem['id']) => void;
  acceptPrice: (id: BasketItem['id']) => void;
}) {
  const { siteValue } = useSiteTranslation();
  const { t } = useTranslation();
  const unavailable = item.status === 'unavailable';

  return (
    <div className={`flex ${roomy ? 'gap-4 py-4' : 'gap-3 py-3'}`}>
      <div className={`shrink-0 overflow-hidden rounded-md ${roomy ? 'size-20 bg-surface-page' : 'size-16 bg-surface-default'} ${unavailable ? 'opacity-60' : ''}`}>
        {siteValue(item.product_image_url && (
          <img
            src={item.product_image_url}
            alt={siteValue(item.product_name)}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ))}
      </div>

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm text-content-primary ${roomy ? 'wrap-anywhere' : 'line-clamp-2'} ${
            unavailable ? 'line-through' : ''
          }`}
        >
          {siteValue(item.product_name)}
        </p>
        {siteValue(item.variant_label && (
          <p className="mt-0.5 text-xs text-content-secondary wrap-anywhere">
            {siteValue(item.variant_label)}
          </p>
        ))}

        {siteValue(unavailable ? (
          <p className="mt-1 text-xs text-content-secondary">
            {t('basket.unavailable', 'این محصول دیگر موجود نیست')}
          </p>
        ) : (
          <div className={`flex flex-wrap items-center gap-2 ${roomy ? 'mt-3' : 'mt-2 justify-between'}`}>
            {/* qty stepper */}
            <div
              className="inline-flex items-center gap-1 rounded-md border border-subtle"
              dir="ltr"
            >
              <button
                type="button"
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                disabled={item.quantity >= 99}
                className="h-7 w-7 flex items-center justify-center text-content-secondary hover:text-content-primary disabled:opacity-40"
                aria-label={t('basket.increase', 'افزایش')}
              >
                <Plus size={13} />
              </button>
              <span className="min-w-[24px] text-center text-xs font-medium tabular-nums">
                {siteValue(toLocalizedDigits(item.quantity))}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateQuantity(item.id, Math.max(1, item.quantity - 1))
                }
                disabled={item.quantity <= 1}
                className="h-7 w-7 flex items-center justify-center text-content-secondary hover:text-content-primary disabled:opacity-40"
                aria-label={t('basket.decrease', 'کاهش')}
              >
                <Minus size={13} />
              </button>
            </div>

            <span className="text-sm font-medium text-content-primary">
              {siteValue(formatPriceFromRial(item.line_total_rial))}
            </span>
          </div>
        ))}

        {/* price drift banner */}
        {siteValue(item.price_changed && !unavailable && (
          <div className={`mt-2 flex flex-wrap items-center gap-2 rounded-md p-2 ${roomy ? 'bg-surface-page' : 'bg-surface-default'}`}>
            <AlertTriangle size={13} className="text-brand-primary shrink-0" />
            <span className="text-xs text-content-secondary flex-1">
              {t('basket.priceChanged', 'قیمت تغییر کرده است')}
            </span>
            <button
              type="button"
              onClick={() => acceptPrice(item.id)}
              className="min-h-6 max-w-full wrap-anywhere text-xs font-medium text-content-primary underline underline-offset-4"
            >
              {t('basket.acceptNewPrice', 'تأیید قیمت جدید')}
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => removeItem(item.id)}
        className="grid size-7 shrink-0 place-items-center self-start text-content-secondary hover:text-brand-primary"
        aria-label={t('basket.remove', 'حذف')}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
