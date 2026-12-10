import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchProduct } from '@/services/productService';
import type { APIProduct } from '@/types/apiProduct';
import { useTranslation } from 'react-i18next';
import { AuthenticatedImage } from '@/components/figma/AuthenticatedImage';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { formatPriceFromRial } from '@/utils/formatters';
import type { Product } from '../components/ProductDetailSheet';
import type { RefineProduct } from './ProductRefinement';
import { useStudioProductImage } from './StudioProductImage';
import { useStoreObservation } from '@/analytics/campaignMeasurement';
import { ProductPurchaseInfo, storeDestination } from './ProductPurchaseInfo';
import { StudioSkuDetails } from './StudioSkuDetails';

/** A single portal above the workspace: photo first, one contextual action. */
export function StudioProductSheet({ sessionId, product, isOpen, onClose, isAlternative, onMakePrimary, isInBasket, onToggleBasket, onPreview, selectionDisabled, previewBusy = false, preview = false }: {
  sessionId?: string; product: Product; isOpen: boolean; onClose: () => void;
  isAlternative: boolean; onMakePrimary: () => void | Promise<boolean>;
  selectionDisabled?: boolean;
  isInBasket: boolean; onToggleBasket: () => void;
  onRefineProduct?: RefineProduct; onPreview?: () => void; previewBusy?: boolean; preview?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const observeStore = useStoreObservation();
  const [choicePending, setChoicePending] = useState(false);
  const [choiceFailed, setChoiceFailed] = useState(false);
  const [detail, setDetail] = useState<{ key: string; data?: APIProduct; failed?: boolean }>();
  const [reload, setReload] = useState(0);
  const photoLoad = useStudioProductImage();
  const [photoIndex, setPhotoIndex] = useState(0);
  const key = product.uniqueLink || product.id;
  useEffect(() => {
    if (!isOpen) return;
    setPhotoIndex(0);
    if (preview || !product.uniqueLink) return;
    const controller = new AbortController();
    setDetail({ key });
    fetchProduct(product.uniqueLink, { signal: controller.signal, sessionId }).then(result => {
      if (!controller.signal.aborted) setDetail({ key, data: result.data, failed: !result.success });
    }).catch(() => {
      if (!controller.signal.aborted) setDetail({ key, failed: true });
    });
    return () => controller.abort();
  }, [isOpen, key, product.uniqueLink, reload, sessionId, preview]);
  const data = detail?.key === key ? detail.data : undefined;
  const seenPhotos = new Set<string>();
  const gallery = [product.image, ...(data?.galleryImages || [])].filter(url => {
    if (!url || seenPhotos.has(url.split('?')[0])) return false;
    seenPhotos.add(url.split('?')[0]); return true;
  });
  const photo = Math.min(photoIndex, Math.max(0, gallery.length - 1));
  const information = data?.merchantDetails;
  const storeLink = storeDestination(product.link);
  const canList = isInBasket || !!product.uniqueLink && product.catalogAvailable !== false &&
    (!product.purchaseStatus || product.purchaseStatus === 'ready');
  const storePrimary = !isAlternative && !canList && !!storeLink;
  const move = (delta: number) => setPhotoIndex((photo + delta + gallery.length) % gallery.length);

  return <Dialog open={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="studio-selection-sheet" dir={i18n.dir()}>
      <header className="studio-selection-sheet-heading"><DialogTitle>{product.name}</DialogTitle><DialogDescription className="sr-only">{t('studioProductLayout.details')}</DialogDescription></header>
      <div className="studio-selection-sheet-scroll">
        <div className="studio-merchant-gallery" data-missing={!gallery.length || photoLoad.failed ? true : undefined} role="region" aria-label={t('studioMerchant.gallery', 'تصاویر محصول')}
          onKeyDown={event => {
            if (gallery.length < 2 || event.target !== event.currentTarget) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);
            }
          }} tabIndex={gallery.length > 1 ? 0 : undefined}>
          {gallery.length > 0 ? photoLoad.image(gallery[photo], product.name, 'studio-selection-sheet-image') : <small>{t('studioDecision.noPhoto')}</small>}
          {photoLoad.retry}
          {gallery.length > 1 && <>
            <div className="studio-merchant-gallery-controls" dir="ltr">
              <button type="button" onClick={() => move(-1)} aria-label={t('studioMerchant.previousPhoto', 'تصویر قبلی')}><ChevronLeft size={20} /></button>
              <span role="status">{t('studioMerchant.photoCount', '{{current}} از {{total}} تصویر', { current: (photo + 1).toLocaleString(i18n.language), total: gallery.length.toLocaleString(i18n.language) })}</span>
              <button type="button" onClick={() => move(1)} aria-label={t('studioMerchant.nextPhoto', 'تصویر بعدی')}><ChevronRight size={20} /></button>
            </div>
            <div className="studio-merchant-thumbnails" aria-label={t('studioMerchant.selectPhoto', 'انتخاب تصویر محصول')}>
              {gallery.map((url, index) => <button type="button" key={url} aria-pressed={photo === index}
                aria-label={t('studioMerchant.photoNumber', 'تصویر {{number}}', { number: (index + 1).toLocaleString(i18n.language) })} onClick={() => setPhotoIndex(index)}>
                <AuthenticatedImage src={url} alt="" loading="lazy" />
              </button>)}
            </div>
          </>}
        </div>
        <div className="studio-selection-sheet-copy"><ProductPurchaseInfo product={product} store={data?.shopName || product.store} storeInFooter={storePrimary} />
          {product.historicalPrice != null && product.historicalPrice !== product.price && <details>
            <summary>{t('studioProductDraft.historicalPrice')}</summary>
            <span>{formatPriceFromRial(product.historicalPrice, true)}</span>
          </details>}
          <StudioSkuDetails product={product} />
          {!preview && !!product.uniqueLink && !data && (detail?.key !== key || !detail.failed) && <p role="status">{t('studioMerchant.loading', 'در حال دریافت مشخصات و تصاویر محصول…')}</p>}
          {detail?.key === key && detail.failed && <div className="studio-merchant-error" role="status">
            <p>{t('studioMerchant.loadError', 'مشخصات کامل محصول بارگذاری نشد.')}</p>
            <Button variant="outline" onClick={() => setReload(value => value + 1)}>{t('studioMerchant.retry', 'تلاش دوباره')}</Button>
          </div>}
          {information && <>
            {information.specifications.length > 0 && <section className="studio-merchant-section">
              <h3>{t('studioMerchant.specifications', 'مشخصات محصول')}</h3>
              <dl className="studio-merchant-specifications">{information.specifications.map(row =>
                <div key={row.label}><dt>{row.label}</dt><dd dir="auto">{row.value}</dd></div>)}</dl>
            </section>}
            {information.description && <section className="studio-merchant-section">
              <h3>{t('studioMerchant.description', 'توضیحات محصول')}</h3>
              <p className="studio-merchant-description" dir="auto">{information.description}</p>
            </section>}
            {!information.description && !information.specifications.length && <p>{t('studioMerchant.noDetails', 'اطلاعات بیشتری از فروشگاه ثبت نشده است.')}</p>}
          </>}
          <div className="studio-selection-sheet-description studio-merchant-section">
            {product.persianReason && <><h3>{t('studioMerchant.inYourDesign', 'در طرح شما')}</h3><p>{product.persianReason}</p></>}
            {!isAlternative && onPreview && <Button variant="outline" disabled={previewBusy} onClick={onPreview}>{t('redesignJourney.preview')}</Button>}
          </div>
        </div>
      </div>
      {choiceFailed && <p role="alert">{t('studioProductDraft.saveFailed')}</p>}
      <footer className="studio-selection-sheet-footer">
        {isAlternative ? <Button disabled={selectionDisabled || choicePending || product.catalogAvailable === false} onClick={async () => {
          setChoicePending(true);
          setChoiceFailed(false);
          try { if (await onMakePrimary() === false) setChoiceFailed(true); }
          catch { setChoiceFailed(true); }
          finally { setChoicePending(false); }
        }}>{t(product.draftAlternative ? 'studioDecision.chooseProduct' : 'studioProductLayout.makePrimary')}</Button> : storePrimary
          ? <Button asChild><a href={storeLink} target="_blank" rel="noopener noreferrer" onClick={() => observeStore(product)}>
            {t(product.merchantDestination === 'shop' ? 'studioDecision.storeHome' : 'studioDecision.visitStore')}
          </a></Button>
          : <Button onClick={onToggleBasket} aria-pressed={isInBasket} disabled={!canList}>{t(isInBasket ? 'studioDecision.removeFromList' : 'studioDecision.addToList')}</Button>}
        {isAlternative && product.draftAlternative && <small>{t('studioDecision.temporarySelection')}</small>}
        {!isAlternative && !canList && !storePrimary && <small>{t('studioDecision.cannotList')}</small>}
      </footer>
    </DialogContent>
  </Dialog>;
}
