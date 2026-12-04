import { ArrowUpRight, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { designShopProducts, featuredDesignShopProducts } from './designShopSample';
import './home-shopping-preview.css';

const photoRoot = '/images/';
const cabin = {
  before: 'home-hero/cabin-before.webp',
  after: 'design-to-shop/sepidar-cabin.webp',
  ratio: '4 / 3',
  split: 76,
};

const markets = [
  { key: 'digikala', logo: 'digikala.svg', url: 'https://www.digikala.com/' },
  { key: 'basalam', logo: 'basalam-icon.png', url: 'https://basalam.com/' },
  { key: 'torob', logo: 'torob-logo.svg', url: 'https://torob.com/' },
  { key: 'rost', logo: 'rost-logo.svg', url: 'https://rost.ir/' },
  { key: 'parshook', logo: 'parshook.jpg', url: 'https://parshook.com/' },
  { key: 'decorma', logo: 'sepidar-decorma-logo.webp', url: 'https://decormair.com/' },
] as const;

type Product = typeof designShopProducts[number];

function useProductCopy() {
  const { siteText, siteLocale } = useSiteTranslation();
  const number = new Intl.NumberFormat(siteLocale());
  return {
    name: (product: Product) => siteText(product.name),
    seller: (product: Product) => siteText(product.seller),
    relation: (product: Product) => siteText(product.inDesign ? 'در این طرح' : 'گزینهٔ مشابه'),
    price: (product: Product) => product.priceToman === null
      ? siteText('استعلام قیمت از فروشنده')
      : siteText('priceFrom' in product && product.priceFrom ? 'از {{price}} تومان' : '{{price}} تومان', {
        price: number.format(product.priceToman),
      }),
  };
}

function ShoppingPreview() {
  const { t, i18n } = useTranslation();
  const productCopy = useProductCopy();
  const [preview, setPreview] = useState<{ id: Product['id']; pinned: boolean } | null>(null);
  const pins = useRef(new Map<Product['id'], HTMLButtonElement>());
  const selected = featuredDesignShopProducts.find(product => product.id === preview?.id);
  const title = t('landing.furnish.project');
  const closePreview = () => {
    if (preview) pins.current.get(preview.id)?.focus();
    setPreview(null);
  };

  return (
    <div className="furnish-preview">
      <header className="furnish-project-header">
        <h3 id="furnish-project-title">{title}</h3>
        <p>{t('landing.furnish.dragHint')}</p>
      </header>
      <figure className="furnish-room" aria-labelledby="furnish-project-title">
        <div
          className="furnish-photo"
          style={{ aspectRatio: cabin.ratio }}
          onPointerLeave={() => setPreview(current => current?.pinned ? current : null)}
          onPointerDown={event => {
            if (event.target instanceof HTMLInputElement) setPreview(null);
          }}
          onKeyDown={event => {
            if (event.key === 'Escape' && preview) {
              event.stopPropagation();
              closePreview();
            }
          }}
        >
          <BeforeAfterSlider
            beforeImage={photoRoot + cabin.before}
            afterImage={photoRoot + cabin.after}
            beforeAlt={t('landing.furnish.cabinBefore')}
            afterAlt={t('landing.furnish.cabinAfter')}
            label={t('landing.home.compareLabel') + ' — ' + title}
            initialPosition={cabin.split}
            mobileVariant={false}
            labels={{ before: t('tryOn.result.before'), after: t('landing.choices.after') }}
            lazy
            afterOverlay={split => (
              <>
                {featuredDesignShopProducts.filter(product => product.x < split - 1).map(product => (
                  <button
                    key={product.id}
                    type="button"
                    className="furnish-pin"
                    style={{ left: product.x + '%', top: product.y + '%' }}
                    ref={node => {
                      if (node) pins.current.set(product.id, node);
                      else pins.current.delete(product.id);
                    }}
                    aria-label={t('landing.furnish.showProduct', { name: productCopy.name(product) })}
                    aria-expanded={product.id === preview?.id}
                    aria-controls={product.id === preview?.id ? 'furnish-pin-details' : undefined}
                    onPointerEnter={event => {
                      if (event.pointerType === 'mouse') {
                        setPreview(current => current?.pinned ? current : { id: product.id, pinned: false });
                      }
                    }}
                    onClick={() => setPreview(current => current?.id === product.id && current.pinned
                      ? null : { id: product.id, pinned: true })}
                  >
                    <span><Plus size={12} aria-hidden /></span>
                  </button>
                ))}
                {selected && selected.x < split - 1 && (
                  <a
                    className="furnish-pin-details"
                    id="furnish-pin-details"
                    dir={i18n.dir()}
                    style={{
                      left: `clamp(min(90px, 30%), ${selected.x}%, calc(100% - min(90px, 30%)))`,
                      bottom: `calc(${100 - selected.y}% + 22px)`,
                    }}
                    href={selected.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img src={selected.image} alt="" width={30} height={35} decoding="async" />
                    <div>
                      <strong>{productCopy.name(selected)}</strong>
                      <span className="furnish-pin-price">{productCopy.price(selected)}</span>
                      <span className="furnish-pin-seller">{productCopy.seller(selected)} <ArrowUpRight size={13} aria-hidden /></span>
                    </div>
                  </a>
                )}
              </>
            )}
          />
        </div>

      </figure>

      <aside className="furnish-list" aria-labelledby="furnish-list-title">
        <h3 id="furnish-list-title">{t('landing.furnish.listTitle')}</h3>
        <ul>
          {designShopProducts.map(product => (
            <li key={product.id} data-active={preview?.id === product.id}>
              <a href={product.url} target="_blank" rel="noopener noreferrer">
                <img src={product.image} width={54} height={54} decoding="async" alt="" />
                <span className="furnish-product-copy">
                  <strong>{productCopy.name(product)}</strong>
                  <small>{productCopy.seller(product)} · {productCopy.relation(product)}</small>
                  <span className="furnish-product-price">{productCopy.price(product)}</span>
                </span>
                <ArrowUpRight size={16} strokeWidth={1.4} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <p>{t('landing.furnish.priceNote')}</p>
      </aside>
    </div>
  );
}

export function HomeShoppingPreview() {
  const { t, i18n } = useTranslation();
  const copy = (key: string) => t('landing.furnish.' + key);

  return (
    <section id="how-it-works" className="furnish-section" dir={i18n.dir()} aria-labelledby="furnish-title">
      <div className="furnish-hero furnish-shell">
        <header className="furnish-hero-copy">
          <h2 id="furnish-title">
            <span>{copy('headline')}</span>
            <span>{copy('headlineEnd')}</span>
          </h2>
          <p>{copy('intro')}</p>
        </header>
        <ul className="furnish-markets" aria-label={copy('marketsLabel')}>
          {markets.map(({ key, logo, url }) => (
            <li key={key} data-market={key}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <img src={'/images/design-to-shop/' + logo} alt="" width={24} height={24} loading="lazy" decoding="async" />
                <span className={key === 'digikala' || key === 'rost' ? 'sr-only' : undefined}>{copy('markets.' + key)}</span>
              </a>
            </li>
          ))}
        </ul>
        <ShoppingPreview />
      </div>
    </section>
  );
}
