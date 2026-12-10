import { alternativePriceBand } from './alternativePriceBand';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { formatPriceFromRial, toLocalizedDigits } from '@/utils/formatters';
import { AlertTriangle, ArrowLeftRight, BarChart3, Check, ChevronDown, Crown, Lightbulb, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import type { Product } from '../components/ProductDetailSheet';
import type { CategoryGroup, InterventionTier } from './types';
import { ProductRefinement, type RefineProduct } from './ProductRefinement';

import type { ProductDraftRow } from './viewState';
import { ProductPurchaseInfo, storeDestination } from './ProductPurchaseInfo';
import { useStudioProductImage } from './StudioProductImage';

const FONT = 'var(--font-family-vazirmatn)';

interface RecommendationCardProps {
  productDraft?: ProductDraftRow;
  group: CategoryGroup;
  tier: InterventionTier;
  isTopPriority: boolean;
  priorityRank: number;
  stepNumber?: number;
  isWhyExpanded: boolean;
  isSaved: boolean;
  isAccepted?: boolean;
  sessionId?: string;
  basketProductIds: Set<string>;
  onToggleWhy: () => void;
  onProductClick: (product: Product) => void;
  onToggleSaved: () => void;
  onToggleAccepted?: () => void;
  onToggleBasketProduct: (productId: string) => void;
  onScrollToAnalysis?: () => void;
  onUpdateQuantity?: (newQuantity: number) => void;
  isLast?: boolean;
  onRefineProduct?: RefineProduct;
  busy?: boolean;
  onMakePrimary?: (productId: string) => void;
}

function impactText(level: CategoryGroup['impactLevel'], t: (key: string, fallback: string) => string) {
  if (level === 'high') return t('studio.result.v2.impact.high', 'اثر بالا');
  if (level === 'medium') return t('studio.result.v2.impact.medium', 'اثر متوسط');
  return t('studio.result.v2.impact.low', 'اثر کم');
}

function ProductPreview({
  product,
  group,
  isSelected,
  isPrimary,
  onOpen,
  onToggle,
  onUpdateQuantity,
  isKey = false,
  onSwap,
  alternativesOpen,
  editorial = false,
}: {
  product: Product & { store?: string; matchScore?: number };
  group: CategoryGroup;
  isSelected: boolean;
  isPrimary: boolean;
  onOpen: () => void;
  onToggle: () => void;
  onUpdateQuantity?: (quantity: number) => void;
  isKey?: boolean;
  onSwap?: () => void;
  alternativesOpen?: boolean;
  editorial?: boolean;
}) {
  const { siteText, siteValue, siteDirection } = useSiteTranslation();
  const { t } = useTranslation();

  const photo = useStudioProductImage();
  return (
    <article className={`studio-product-preview ${isPrimary ? 'is-primary' : ''}${editorial ? ' studio-decision-product' : ''}`} dir={siteDirection()}>
      <button type="button" className="studio-product-image-button" onClick={onOpen} aria-label={siteText("{{v0}}: {{v1}}", { v0: t('studio.result.v2.card.viewProduct', 'مشاهده جزئیات محصول'), v1: product.name })}>
        {photo.image(product.image, siteValue(product.name), 'studio-product-image')}
        {isKey && !editorial && <span className="studio-product-key" dir={siteDirection()}><Crown size={14} aria-hidden="true" />{t('studioProductLayout.keyProduct')}</span>}
      </button>
      <div className="studio-product-copy" dir={siteDirection()}>
        {photo.retry}
        {!editorial && <span className="studio-product-category">{siteValue(product.category || (group.categoryDisplay !== product.name ? group.categoryDisplay : ''))}</span>}
        {isPrimary && group.changeKind && <span className="studio-product-change" data-change={group.changeKind}>{t(group.changeKind === 'added' ? 'studioProject.productAdded' : 'studioProject.productChanged', group.changeKind === 'added' ? 'اضافه‌شده' : 'تغییرکرده')}</span>}
        <button type="button" className="studio-product-name" onClick={onOpen}>{siteValue(product.name)}</button>
        {product.designMatch && (!editorial || product.designMatch === 'reference') && <p className="studio-product-match">
          {siteText(product.designMatch === 'reference' ? 'محصول استفاده‌شده در طراحی' : 'گزینهٔ مشابه')}
        </p>}
        {editorial && product.persianReason && <p className="studio-product-reason">{siteValue(product.persianReason)}</p>}
        <ProductPurchaseInfo product={product} quantity={group.quantity || 1} compact={editorial} />
        {product.variantId != null && <p className="studio-product-size">
          {product.dimensionsCm?.width_cm && product.dimensionsCm?.length_cm
            ? `${toLocalizedDigits(product.dimensionsCm.width_cm)} × ${toLocalizedDigits(product.dimensionsCm.length_cm)} ${t('studioV2.cm')}` : product.variantLabel}
        </p>}
        {isPrimary && isSelected && onUpdateQuantity && <div className="studio-quantity-control">
          <span>{t('studio.result.v2.basket.quantity', 'تعداد')}</span>
          <div className="studio-quantity-stepper" dir="ltr">
          <button type="button" onClick={() => onUpdateQuantity(Math.max(1, group.quantity - 1))} disabled={!!product.purchaseStatus || group.quantity <= 1} aria-label={t('basket.decrease', 'کاهش تعداد')}><Minus size={16} /></button>
          <strong>{siteValue(toLocalizedDigits(group.quantity || 1))}</strong>
          <button type="button" onClick={() => onUpdateQuantity(Math.min(99, (group.quantity || 1) + 1))} disabled={!!product.purchaseStatus || group.quantity >= 99} aria-label={t('basket.increase', 'افزایش تعداد')}><Plus size={16} /></button>
          </div>
        </div>}
      </div>
      <div className="studio-product-row-actions" dir={siteDirection()}>
        <Button variant={isSelected ? 'outline' : 'default'}
          type="button"
          className={`studio-product-select ${isSelected ? 'is-selected' : ''}`}
          onClick={onToggle}
          disabled={!isSelected && (!product.uniqueLink || product.catalogAvailable === false || (!!product.purchaseStatus && product.purchaseStatus !== 'ready'))}
          aria-pressed={isSelected}
          dir={siteDirection()}
        >
          {isSelected ? <Trash2 size={16} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
          <span className="studio-product-select-label">{siteValue(isSelected
            ? t('studioDecision.removeFromList')
            : t('studioDecision.addToList'))}</span>
        </Button>
        {onSwap && <Button variant="outline" className="studio-swap-toggle" aria-expanded={alternativesOpen} aria-controls={`alternatives-${group.itemId}`} onClick={onSwap}><ArrowLeftRight size={16} aria-hidden="true" />{t(editorial || !storeDestination(product.link) ? 'studioDecision.browseAlternatives' : 'studioProductLayout.swap')}</Button>}
      </div>
    </article>
  );
}

function AlternativeOption({ product, label, tags, suggested, disabled, onOpen, reference = false }: {
  product: Product; label: string; tags: React.ReactNode; suggested?: boolean; disabled?: boolean; onOpen: () => void; reference?: boolean;
}) {
  const { t } = useTranslation();
  const { siteValue } = useSiteTranslation();
  const photo = useStudioProductImage();
  return <div className="studio-swap-option-wrap">
    <button type="button" className={reference ? 'studio-swap-reference' : 'studio-swap-option'} data-recommended={suggested || undefined}
      aria-label={label} onClick={onOpen} disabled={disabled}>
      <span className="studio-swap-image">{photo.image(product.image, '')}</span>
      {tags}
      {product.catalogAvailable === false && <small>{t(product.stockCount === 0 ? 'studioDecision.outOfStock' : 'studioDecision.catalogInactive')}</small>}
      <strong>{product.priceUnknown ? t('redesignJourney.unpriced') : siteValue(formatPriceFromRial(product.price, true))}</strong>
      <span className="studio-swap-name" title={siteValue(product.name)}>{siteValue(product.name)}</span>
    </button>
    {photo.retry}
  </div>;
}

export function RecommendationCard({
  group,
  productDraft,
  stepNumber,
  isWhyExpanded,
  isAccepted = false,
  basketProductIds,
  onToggleWhy,
  onProductClick,
  onToggleAccepted,
  onToggleBasketProduct,
  onUpdateQuantity,
  isTopPriority,
  onRefineProduct,
  busy = false,
}: RecommendationCardProps) {
  const { siteValue, siteDirection } = useSiteTranslation();
  const { t } = useTranslation();
  const [alternativesOpen, setAlternativesOpen] = useState(false);
  const heroProduct = group.conceptAlternatives ? null : group.products[0] || null;
  const [results, setResults] = useState<{ products: Product[]; message?: string }>();
  const regular = group.products.slice(group.conceptAlternatives ? 0 : 1, 11);
  const displayed = results?.products.length ? results.products : regular;
  const subject = heroProduct || group.products[0] || {
    id: String(group.itemId), name: group.categoryDisplay, image: '', price: 0, category: group.category,
  };
  const priceLabels = { economic: t('studioAlternatives.economic', 'اقتصادی‌تر'), similar: t('studioAlternatives.similar', 'قیمت هم‌رده'), higher: t('studioAlternatives.higher', 'قیمت بالاتر') };
  const isActionItem = group.actionStatus !== 'available' || !heroProduct;
  const problem = group.recommendationReasonFa;
  const solution = group.designRationaleFa;

  return (
    <div className={`studio-recommendation${isActionItem ? '' : ' studio-product-row'}`} style={{ fontFamily: FONT }} dir={siteDirection()}>
    <article
      id={`recommendation-${group.itemId}`}
      className="studio-recommendation-card"
      tabIndex={-1}
    >
      {isActionItem && <header className="studio-recommendation-header">
        {group.changeKind && <span className="studio-product-change" data-change={group.changeKind}>{t(group.changeKind === 'added' ? 'studioProject.productAdded' : 'studioProject.productChanged', group.changeKind === 'added' ? 'اضافه‌شده' : 'تغییرکرده')}</span>}
        <button type="button" className="studio-details-toggle studio-why-button" onClick={onToggleWhy} aria-expanded={isWhyExpanded} aria-controls={`recommendation-detail-${group.itemId}`}>
          <span>{t('studio.result.v2.card.whyChange', 'چرا این تغییر؟')}</span>
          <ChevronDown className={isWhyExpanded ? 'is-open' : ''} size={16} />
        </button>
        <div className="studio-recommendation-step" dir="ltr">{siteValue(String(stepNumber || 1).padStart(2, '0'))}</div>
        <div className="studio-recommendation-title">
          <h3>{siteValue(group.categoryDisplay)}</h3>
        </div>
        {group.impactKnown !== false && <span className="studio-recommendation-impact">{siteValue(impactText(group.impactLevel, t))}</span>}
      </header>}

      {isActionItem && <div id={`recommendation-detail-${group.itemId}`} hidden={!isWhyExpanded} className="studio-recommendation-detail">
      <div className="studio-recommendation-copy">
        {problem && <div className="studio-recommendation-fact"><span className="studio-recommendation-fact-icon"><AlertTriangle size={18} aria-hidden="true" /></span><strong>{t('studio.result.v2.card.problemStatement', 'مشکل فعلی')}</strong><p>{siteValue(problem)}</p></div>}
        {solution && <div className="studio-recommendation-fact"><span className="studio-recommendation-fact-icon"><Lightbulb size={18} aria-hidden="true" /></span><strong>{t('studio.result.v2.card.designStrategy', 'راهکار پیشنهادی')}</strong><p>{siteValue(solution)}</p></div>}
        {group.impactKnown !== false && <div className="studio-recommendation-fact"><span className="studio-recommendation-fact-icon"><BarChart3 size={18} aria-hidden="true" /></span><strong>{t('studio.result.v2.card.expectedImpact', 'اثر مورد انتظار')}</strong><p>{siteValue(impactText(group.impactLevel, t))}</p></div>}
      </div>
        {group.recommendedSize && <span>{siteValue(group.recommendedSize)}</span>}
      </div>}

      {siteValue(!isActionItem && heroProduct && (
          <ProductPreview
            product={heroProduct}
            group={group}
            isPrimary
            isKey={isTopPriority}
            editorial={!!productDraft}
            onSwap={!productDraft?.keeps?.some(item => item.kept) && (regular.length > 0 || productDraft) ? () => setAlternativesOpen(value => !value) : undefined}
            alternativesOpen={alternativesOpen}
            isSelected={basketProductIds.has(heroProduct.id)}
            onOpen={() => onProductClick(heroProduct)}
            onToggle={() => onToggleBasketProduct(heroProduct.id)}
            onUpdateQuantity={onUpdateQuantity}
          />
      ))}

      {siteValue(isActionItem && (
        <div className="studio-action-item">
          {siteValue(group.actionGuidance && <p>{siteValue(group.actionGuidance)}</p>)}
          {siteValue(group.placements.length > 0 && (
            <div className="studio-placement-list">
              {siteValue(group.placements.map((placement) => <span key={placement}>{siteValue(placement)}</span>))}
            </div>
          ))}
        </div>
      ))}

      {!isActionItem && (solution && solution !== problem || !productDraft && (problem || onToggleAccepted || onRefineProduct)) && <details className="studio-v9-design-decision">
        <summary><span>{siteValue(group.categoryDisplay)} · {t('studio.result.v2.card.whyChange', 'چرا این تغییر؟')}</span><ChevronDown size={18} aria-hidden="true" /></summary>
        {!productDraft && problem && <p>{siteValue(problem)}</p>}
        {solution && solution !== problem && <p>{siteValue(solution)}</p>}
        {onToggleAccepted && <button type="button" className={`studio-primary-button studio-accept-button ${isAccepted ? 'is-selected' : ''}`} onClick={onToggleAccepted} aria-pressed={isAccepted}>
          {siteValue(isAccepted ? t('studio.v9.decisionSelected', 'تغییر انتخاب شد') : t('studio.v9.acceptDecision', 'انتخاب این تغییر'))}
        </button>}
        {heroProduct && !productDraft && onRefineProduct && <ProductRefinement key={heroProduct.id} product={heroProduct} busy={busy} onSubmit={onRefineProduct} />}
      </details>}
      {isActionItem && onToggleAccepted && <div className="studio-recommendation-actions">
        <button type="button" className={`studio-primary-button studio-accept-button ${isAccepted ? 'is-selected' : ''}`} onClick={onToggleAccepted} aria-pressed={isAccepted}>
          {siteValue(isAccepted ? <Check size={17} /> : null)}
          {siteValue(isAccepted ? t('studio.v9.decisionSelected', 'تغییر انتخاب شد') : t('studio.v9.acceptDecision', 'انتخاب این تغییر'))}
        </button>
      </div>}
    {productDraft && <div className="studio-product-draft-action">
      {productDraft.action && <span role="status">{t(productDraft.action === 'replace' ? 'studioProductDraft.replacement' : 'studioProductDraft.removed', { name: productDraft.selectedName || '…' })}</span>}
      {productDraft.selectedUnavailable && <span>{t('studioProductDraft.catalogUnavailable')}</span>}
      {productDraft.keeps?.map(item => <Button key={item.id} variant="ghost" aria-pressed={item.kept}
        disabled={productDraft.disabled} onClick={() => { setAlternativesOpen(false); item.toggle(); }}>
        {t(item.kept ? 'studioDecision.undoKeep' : 'studioDecision.keepNamed', { name: item.name })}
      </Button>)}
      {!productDraft.keeps?.some(item => item.kept) && <Button type="button" variant="ghost" disabled={productDraft.disabled} onClick={productDraft.action ? productDraft.onRestore : productDraft.onRemove}>
        {productDraft.action ? t('studioDecision.restoreProduct', { name: heroProduct?.name || group.categoryDisplay }) : t('studioDecision.removeDesign')}
      </Button>}
    </div>}
    {(group.conceptAlternatives && regular.length > 0 || productDraft && isActionItem) && <Button variant="outline" onClick={() => setAlternativesOpen(value => !value)} aria-expanded={alternativesOpen}>{t("studio.result.v2.product.alternativesTitle", "مقایسه جایگزین‌ها")}</Button>}
    {((!isActionItem || group.conceptAlternatives) && regular.length > 0 || productDraft) && <section id={`alternatives-${group.itemId}`} hidden={!alternativesOpen} className={`studio-alternatives${productDraft ? " studio-decision-comparison" : ""}`} aria-label={t('studio.result.v2.product.alternativesTitle', 'مقایسه جایگزین‌ها')}>
      <div className="studio-alternatives-heading">
        <h4>{productDraft ? t('studio.result.v2.product.alternativesTitle') : regular.length === 2 ? t('studio.result.v2.card.alternatives', 'دو جایگزین') : toLocalizedDigits(t('studio.result.v2.card.alternativeCount', { count: regular.length, defaultValue: '{{count}} جایگزین دیگر' }))}</h4>
        <Button variant="ghost" size="icon" aria-label={t('common.close', 'بستن')} onClick={() => setAlternativesOpen(false)}><X size={16} aria-hidden="true" /></Button>
      </div>
      {productDraft?.searchNotice && <p className="text-content-secondary">{productDraft.searchNotice}</p>}
      {productDraft && <ProductRefinement scopedSearch product={subject} busy={false} onSubmit={async (_product, text) => {
        const response = await productDraft.onSearch(text);
        if (!response) return false;
        setResults(response);
        return true;
      }} />}
      {productDraft && <p role="status">{results?.message ?? (!displayed.length ? t('studioProductDraft.empty') : '')}</p>}
      {!!results?.products.length && <Button type="button" variant="ghost" onClick={() => setResults(undefined)}>{t('studioProductDraft.savedOptions')}</Button>}
      <div className="studio-alternatives-grid" data-single={!productDraft && displayed.length === 1 || undefined}
        data-count={displayed.length + Number(!!productDraft && !!heroProduct)} id={`alternative-options-${group.itemId}`}>
        {productDraft && heroProduct && <AlternativeOption reference product={heroProduct}
          label={`${t('studioDecision.comparisonReference')}: ${siteValue(heroProduct.name)}`}
          tags={<span className="studio-comparison-delta">{t('studioDecision.comparisonReference')}</span>}
          onOpen={() => onProductClick(heroProduct)} />}
        {displayed.map((product, index) => {
          const band = heroProduct && alternativePriceBand(product.price, product.priceUnknown, heroProduct.price, heroProduct.priceUnknown);
          const difference = band && heroProduct ? product.price - heroProduct.price : null;
          return <AlternativeOption key={product.id} product={product} suggested={!productDraft && index < 3}
            label={`${t('studio.result.v2.card.viewProduct', 'مشاهده جزئیات محصول')}: ${siteValue(product.name)}`}
            onOpen={() => onProductClick(productDraft ? { ...product, draftAlternative: true } : product)}
            disabled={!productDraft && busy} tags={<>
              {!productDraft && <span className="studio-swap-label">{index < 3 && <span className="studio-swap-tag">{t('studioProductLayout.suggestionNumber', 'پیشنهاد')} {siteValue(toLocalizedDigits(index + 1))}</span>}</span>}
              {productDraft ? difference != null && <span className="studio-comparison-delta">
                {difference === 0 ? t('studioDecision.samePrice') : t(difference < 0 ? 'studioDecision.lowerPrice' : 'studioDecision.higherPrice', { amount: formatPriceFromRial(Math.abs(difference)) })}
              </span> : band && <span className="studio-swap-tag">{priceLabels[band]}</span>}
              {group.imageFirstAlternatives && <span className="studio-swap-tag">{t('studioProductLayout.notUsedInDesign', 'در طرح استفاده نشده')}</span>}
            </>} />;
        })}
      </div>
    </section>}
    </article>
    </div>
  );
}
