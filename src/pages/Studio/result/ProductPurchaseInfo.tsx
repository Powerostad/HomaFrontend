import { useTranslation } from 'react-i18next';
import { useStoreObservation } from '@/analytics/campaignMeasurement';
import { formatPriceFromRial } from '@/utils/formatters';
import type { Product } from '../components/ProductDetailSheet';

export function storeDestination(value?: string) {
  try {
    const url = new URL(value ?? '');
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function ProductPurchaseInfo({ product, quantity, store = product.store, storeInFooter = false, compact = false }: { product: Product; quantity?: number; store?: string; storeInFooter?: boolean; compact?: boolean }) {
  const { t, i18n } = useTranslation();
  const observeStore = useStoreObservation();
  const url = storeDestination(product.link);
  const known = !product.priceUnknown && product.price > 0;
  const unit = formatPriceFromRial(product.price, true);
  return <div className="studio-purchase-info">
    <strong className="studio-price">{known
      ? compact && quantity != null && quantity > 1 ? t('studioDecision.each', { unit }) : unit
      : t('redesignJourney.unpriced')}</strong>
    {compact
      ? quantity != null && quantity > 1 && <small>
        {t('studioDecision.countItems', { qty: quantity.toLocaleString(i18n.language) })}
        {known && <> · {t('studioDecision.lineTotal', { total: formatPriceFromRial(product.price * quantity) })}</>}
      </small>
      : <>
        {!!quantity && <small>{known ? t('studioDecision.unitLine', { qty: quantity.toLocaleString(i18n.language), unit })
          : t('studio.result.v2.basket.quantity') + ' ' + quantity.toLocaleString(i18n.language)}</small>}
        {known && quantity != null && quantity > 1 && <small>{t('studioDecision.lineTotal', { total: formatPriceFromRial(product.price * quantity) })}</small>}
      </>}
    {storeInFooter && url ? store && <small>{t('studioDecision.storeLink', { name: store })}</small> : url ? <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => observeStore(product)}>
      {product.merchantDestination === 'shop' ? t('studioDecision.storeHome') : t('studioDecision.visitStore')}{store && <> · <bdi>{store}</bdi></>}
    </a> : <small>{store && <>{t('studioDecision.storeLink', { name: store })} · </>}{t('studioDecision.noLink')}</small>}
    {product.stockCount === 0 ? <small>{t('studioDecision.outOfStock')}</small>
      : product.catalogAvailable === false ? <small>{t('studioDecision.catalogInactive')}</small>
      : product.purchaseStatus && product.purchaseStatus !== 'ready' && <small>{t('studioDecision.checkPurchase')}</small>}
  </div>;
}
