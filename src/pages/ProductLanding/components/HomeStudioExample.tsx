import { ExternalLink, ShoppingBag, X } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { designShopProducts, featuredDesignShopProducts } from './designShopSample';
import './home-studio-example.css';

/**
 * The canvas for this component is at tempo/designs/design-system/public-editorial/index.canvas.tsx.
 * If you adjust it, keep that canvas and its asset declaration in sync.
 */
export function HomeStudioExample(_props: { onStudioStart?: () => void }) {
  const { siteText: t, siteDirection, siteLocale } = useSiteTranslation();
  const [preview, setPreview] = useState<{ id: typeof featuredDesignShopProducts[number]['id']; pinned: boolean } | null>(null);
  const number = new Intl.NumberFormat(siteLocale());

  function productPrice(product: (typeof designShopProducts)[number]) {
    return product.priceToman === null
      ? t('استعلام قیمت از فروشنده')
      : t('priceFrom' in product && product.priceFrom ? 'از {{price}} تومان' : '{{price}} تومان', {
        price: number.format(product.priceToman),
      });
  }

  function productCard(product: (typeof designShopProducts)[number]) {
    const relation = t(product.inDesign ? 'در این طرح' : 'گزینهٔ مشابه');
    return (
      <a key={product.id} className="ds-product" data-product={product.id}
        href={product.url} target="_blank" rel="noopener noreferrer"
        aria-label={t('{{name}}، {{relation}}، مشاهده در {{seller}}', { name: t(product.name), relation, seller: t(product.seller) })}>
        <img className="ds-product-photo" src={product.image} alt="" width={180} height={118} loading="lazy" decoding="async" />
        <h3>{t(product.name)}</h3>
        <p className="ds-product-relation">{relation}</p>
        <p className="ds-product-price">{productPrice(product)}</p>
        <div className="ds-product-seller">
          {product.logo && <img src={product.logo} alt="" width={26} height={20} loading="lazy" />}
          <span>{t(product.seller)}</span>
          <ExternalLink size={14} strokeWidth={1.5} aria-hidden />
        </div>
      </a>
    );
  }

  return (
    <section id="how-it-works" className="hs-studio ds-section" dir={siteDirection()} aria-labelledby="hs-studio-title">
      <header className="ds-heading">
        <h2 id="hs-studio-title">{t('وسایل طرحت رو بخر')}</h2>
        <p>{t('هما وسایل متناسب با طرحت رو پیشنهاد می‌ده و نشون می‌ده از کدوم فروشنده‌های ایرانی می‌تونی بخری.')}</p>
      </header>

      <div className="ds-composition">
        <div className="ds-project"
          onPointerLeave={() => setPreview(current => current?.pinned ? current : null)}
          onKeyDown={event => {
            if (event.key !== 'Escape' || !preview) return;
            event.currentTarget.querySelector<HTMLButtonElement>('.ds-hotspot[aria-expanded="true"]')?.focus();
            setPreview(null);
          }}>
          <img className="ds-project-image" src="/images/design-to-shop/sepidar-cabin.webp"
            alt={t('اتاق کلبهٔ سپیدار با روتختی روشن، آینهٔ چوبی و فرش کرم')}
            width={1448} height={1086} loading="lazy" decoding="async" />
          {featuredDesignShopProducts.map(product => {
            const expanded = preview?.id === product.id;
            const panelId = `ds-preview-${product.id}`;
            return <Fragment key={product.id}>
              <button type="button" className="ds-hotspot"
                style={{ left: product.x + '%', top: product.y + '%' }}
                aria-label={t('دیدن پیشنهاد {{name}}', { name: t(product.name) })}
                aria-expanded={expanded}
                aria-controls={expanded ? panelId : undefined}
                onPointerEnter={event => {
                  if (event.pointerType === 'mouse') setPreview(current => current?.pinned ? current : { id: product.id, pinned: false });
                }}
                onClick={() => setPreview(current => current?.id === product.id && current.pinned ? null : { id: product.id, pinned: true })}>
                <span />
              </button>
              {expanded && <div id={panelId} className="ds-hotspot-preview"
                style={{ left: `clamp(calc(var(--ds-preview-width) / 2 + 8px), ${product.x}%, calc(100% - var(--ds-preview-width) / 2 - 8px))`,
                  ...(product.y < 50 ? { insetBlockStart: `calc(${product.y}% + 21px)` }
                    : { insetBlockEnd: `calc(${100 - product.y}% + 21px)` }) }}>
                <a className="ds-hotspot-product" href={product.url} target="_blank" rel="noopener noreferrer">
                  <img src={product.image} width={56} height={64} alt="" decoding="async" />
                  <span>
                    <strong>{t(product.name)}</strong>
                    <small>{t(product.inDesign ? 'در این طرح' : 'گزینهٔ مشابه')} · {productPrice(product)}</small>
                    <small>{t('قیمت روز در {{seller}}', { seller: t(product.seller) })} <ExternalLink size={12} aria-hidden /></small>
                  </span>
                </a>
                <button type="button" className="ds-hotspot-close" aria-label={t('بستن')}
                  onClick={event => {
                    event.currentTarget.closest('.ds-project')
                      ?.querySelector<HTMLButtonElement>('.ds-hotspot[aria-expanded="true"]')?.focus({ preventScroll: true });
                    setPreview(null);
                  }}><X size={16} aria-hidden /></button>
              </div>}
            </Fragment>;
          })}
        </div>
        <div className="ds-floating-products" aria-label={t('محصولات پیشنهادی برای این فضا')}>
          {featuredDesignShopProducts.map(productCard)}
        </div>
      </div>

      <Dialog>
        <DialogTrigger asChild>
          <Button className="ds-shop-button" type="button"><ShoppingBag size={20} strokeWidth={1.35} aria-hidden />
            {t('دیدن پیشنهادهای خرید')}
          </Button>
        </DialogTrigger>
        <DialogContent dir={siteDirection()} className="ds-shopping-dialog">
          <DialogTitle>{t('محصولات پیشنهادی برای این فضا')}</DialogTitle>
          <DialogDescription>{t('قیمت روز و خرید در سایت فروشنده.')}</DialogDescription>
          <div className="ds-shopping-products">{designShopProducts.map(product => productCard(product))}</div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
