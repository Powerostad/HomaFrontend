import { ArrowDown, ArrowUpLeft, ArrowUpRight, ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { featuredDesignShopProducts } from './designShopSample';
import './home-market-journey.css';

const steps = ['browse', 'search', 'select', 'room'] as const;
const criteria = ['space', 'taste', 'budget'] as const;
const stores = [
  { key: 'digikala', logo: 'digikala.svg', x: 4, y: 23, tilt: -12 },
  { key: 'torob', logo: 'torob-logo.svg', x: 34, y: 14, tilt: 9 },
  { key: 'basalam', logo: 'basalam-icon.png', x: 62, y: 24, tilt: -12 },
  { key: 'parshook', logo: 'parshook.jpg', x: 14, y: 42, tilt: 7 },
  { key: 'decorma', logo: 'sepidar-decorma-logo.webp', x: 56, y: 47, tilt: 10 },
  { key: 'rost', logo: 'rost-logo.svg', x: 2, y: 63, tilt: -8 },
  { key: 'digikala', logo: 'digikala.svg', x: 32, y: 66, tilt: 7 },
  { key: 'torob', logo: 'torob-logo.svg', x: 66, y: 69, tilt: -10 },
] as const;
const products = featuredDesignShopProducts.slice(0, 3);

// Leave a short pause at each composition so the text can be read while scrolling.
function blend(progress: number) {
  const x = Math.max(0, Math.min(1, (progress - .13) / .74));
  return x * x * (3 - 2 * x);
}

export function HomeMarketJourney({ onStudioStart }: { onStudioStart?: () => void }) {
  const { t, i18n } = useTranslation();
  const { siteText } = useSiteTranslation();
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(0);
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const step = steps[active];
  const hasRoom = step === 'room';
  const product = products[selected];
  const isRtl = i18n.dir() === 'rtl';
  const Prev = isRtl ? ChevronRight : ChevronLeft;
  const Next = isRtl ? ChevronLeft : ChevronRight;
  const External = isRtl ? ArrowUpLeft : ArrowUpRight;
  const copy = (key: string) => t('landing.marketJourney.' + key);
  useEffect(() => {
    const section = track.current!;
    const panel = scene.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let previous = -1;
    const update = () => {
      frame = 0;
      const { top, height } = section.getBoundingClientRect();
      const span = Math.max(1, height - panel.offsetHeight);
      const position = Math.max(0, Math.min(3, -top / span * 3));
      const progress = reduced.matches ? Math.round(position) : position;
      if (progress === previous) return;
      if (Math.round(progress) !== Math.round(previous)) setActive(Math.round(progress));
      previous = progress;
      panel.style.setProperty('--progress', String(progress / 3));
      panel.style.setProperty('--sort', String(blend(progress)));
      panel.style.setProperty('--fan', String(blend(progress - 1)));
      panel.style.setProperty('--dock', String(blend(progress - 2)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, []);

  const goTo = (index: number) => {
    const { top, height } = track.current!.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + top + (height - scene.current!.offsetHeight) * index / 3,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };
  const move = (offset: number) => goTo(Math.max(0, Math.min(3, active + offset)));

  return (
    <section ref={track} id="market-to-home" className="market-journey" dir={i18n.dir()} aria-label={copy('label')} data-step={step}>
      <div ref={scene} className="market-journey-inner">
        <div className="market-journey-stage">
          <div className="market-journey-copy" id="market-journey-copy" aria-live="polite">
            {steps.map(key => (
              <div key={key} className="market-journey-message" aria-hidden={step !== key}>
                <h2>{copy(`steps.${key}.title`)}</h2>
                <p>{copy(`steps.${key}.body`)}</p>
                {key === 'room' && (
                  <div className="market-journey-result">
                    <a href={product.url} target="_blank" rel="noopener noreferrer">
                      <span>
                        <strong>{siteText(product.name)}</strong>
                        <small>{siteText(product.seller)} · {siteText(product.inDesign ? 'در این طرح' : 'گزینهٔ مشابه')}</small>
                      </span>
                      <span className="market-journey-seller"><span>{copy('viewSeller')}</span><External size={16} aria-hidden="true" /></span>
                    </a>
                    <Link to="/studio" onClick={onStudioStart}>{t('landing.choices.start')} <External size={16} aria-hidden="true" /></Link>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="market-journey-art" id="market-journey-art" onTouchStart={event => {
            const point = event.touches[0];
            touchStart.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
          }} onTouchCancel={() => { touchStart.current = null; }} onTouchEnd={event => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start) return;
            const { clientX, clientY } = event.changedTouches[0];
            const dx = clientX - start.x;
            if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(clientY - start.y) * 1.4) {
              move(Math.sign(dx) * (isRtl ? 1 : -1));
            }
          }}>
            <div className="market-journey-shops" aria-hidden="true">
              {stores.map((store, index) => (
                <div key={index} className="market-journey-shop" style={{
                  '--shop-x': `${store.x}cqw`, '--shop-y': `${store.y}cqh`, '--shop-tilt': `${store.tilt}deg`,
                  '--grid-x': `${4 + index % 3 * 31}cqw`, '--grid-y': `${15 + Math.floor(index / 3) * 14}cqh`,
                } as CSSProperties}>
                  <img src={`/images/design-to-shop/${store.logo}`} alt="" loading="lazy" decoding="async" />
                  <span dir={i18n.dir()}>{t(`landing.furnish.markets.${store.key}`)}</span>
                  <X size={14} className="market-journey-tab-close" />
                </div>
              ))}
            </div>

            <div className="market-journey-filter" aria-hidden={step !== 'search'}>
              <span className="market-journey-lens"><Search aria-hidden="true" /></span>
              <ArrowDown className="market-journey-filter-arrow" size={18} aria-hidden="true" />
              <ul>{criteria.map(key => <li key={key}>{copy(`criteria.${key}`)}</li>)}</ul>
            </div>

            <figure className="market-journey-room" aria-hidden={!hasRoom}>
              <img src="/images/design-to-shop/sepidar-cabin.webp" alt={t('landing.furnish.cabinAfter')}
                width="1448" height="1086" loading="lazy" decoding="async" />
              {products.map((item, index) => (
                <button type="button" className="market-journey-pin" key={item.id} disabled={!hasRoom}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  aria-label={t('landing.furnish.showProduct', { name: siteText(item.name) })}
                  aria-pressed={selected === index} onClick={() => setSelected(index)}>
                  <Plus size={16} aria-hidden="true" />
                </button>
              ))}
            </figure>

            <div className="market-journey-products" aria-hidden={!hasRoom && step !== 'select'}>
              {products.map((item, index) => (
                <button type="button" key={item.id} className="market-journey-product" dir={i18n.dir()}
                  disabled={!hasRoom} aria-pressed={hasRoom ? selected === index : undefined}
                  onClick={() => setSelected(index)}>
                  <img src={item.image} alt="" width="140" height="120" loading="lazy" decoding="async" />
                  <span><strong>{siteText(item.name)}</strong><small>{siteText(item.seller)}</small></span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <nav className="market-journey-nav" aria-label={copy('label')}>
          <div className="market-journey-steps">
            {steps.map((key, index) => (
              <button type="button" key={key} aria-current={index === active ? 'step' : undefined}
                aria-controls="market-journey-copy market-journey-art" onClick={() => goTo(index)}>
                {copy(`steps.${key}.tab`)}
              </button>
            ))}
          </div>
          <div className="market-journey-arrows">
            <button type="button" disabled={active === 0} onClick={() => move(-1)} aria-label={t('landing.heroGallery.previous')}>
              <Prev size={19} aria-hidden="true" />
            </button>
            <button type="button" disabled={hasRoom} onClick={() => move(1)} aria-label={t('landing.heroGallery.next')}>
              <Next size={19} aria-hidden="true" />
            </button>
          </div>
        </nav>
      </div>
    </section>
  );
}
