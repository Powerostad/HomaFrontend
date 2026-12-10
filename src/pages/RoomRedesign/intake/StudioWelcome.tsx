import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { featuredDesignShopProducts } from '@/pages/ProductLanding/components/designShopSample';
import { restoreStudioDraft } from './studioDraft';
import './studio-welcome.css';

const after = '/images/design-to-shop/sepidar-cabin.webp';
const before = '/images/home-hero/cabin-before.webp';

export function StudioWelcome({ sample, signedIn, signIn }: { sample: boolean; signedIn?: boolean; signIn?: () => void }) {
  const { siteText: copy, siteDirection, siteLocale } = useSiteTranslation();
  const [selected, setSelected] = useState(2);
  const [compare, setCompare] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  useEffect(() => {
    if (sample) return;
    let active = true;
    void restoreStudioDraft().then(draft => { if (active) setHasDraft(!!draft); });
    return () => { active = false; };
  }, [sample]);
  const product = featuredDesignShopProducts[selected];
  const Back = siteDirection() === 'rtl' ? ArrowRight : ArrowLeft;
  const price = product.priceToman === null
    ? copy('قیمت در فروشگاه')
    : [product.priceFrom && copy('از'), new Intl.NumberFormat(siteLocale()).format(product.priceToman), copy('تومان')].filter(Boolean).join(' ');

  if (!sample) return (
    <main className="studio-welcome" dir={siteDirection()}>
      <div className="sw-photos" aria-hidden="true">
        <img src="/images/home-story/accessories-before.webp" alt="" fetchPriority="high" />
        <img src="/images/home-story/accessories-after.webp" alt="" />
      </div>
      <Link className="sw-mark" to="/" aria-label={copy('بازگشت به خانه')}>HOMA</Link>
      <h1>{copy('تغییر خونه‌ات رو روی عکس خودت ببین')}</h1>
      <footer>
        <p className="sw-credit-note">{copy('شروع هر طرح یک اعتبار می‌خواد. اعتبار هدیه بعد از ورود بررسی می‌شه.')}</p>
        <Link className="sw-start" to="/studio?view=photo">{copy(hasDraft ? 'ادامهٔ پیش‌نویس' : 'انتخاب عکس فضا')}</Link>
        <div className="sw-links">
          <Link to="/studio?view=sample">{copy('دیدن نمونه')}</Link>
          {signedIn ? <Link to="/studio/projects">{copy('طراحی‌های من')}</Link>
            : <button type="button" onClick={signIn}>{copy('ورود به حساب')}</button>}
        </div>
      </footer>
    </main>
  );

  return (
    <main className="studio-sample" dir={siteDirection()}>
      <header className="studio-sample-top">
        <Link to="/studio" aria-label={copy('بازگشت به استودیو')}><Back size={20} /></Link>
        <span className="studio-welcome-mark" dir="ltr">HOMA <span>STUDIO</span></span>
      </header>
      <section className="studio-sample-layout" aria-labelledby="studio-sample-title">
        <div className="studio-sample-title">
          <h1 id="studio-sample-title">{copy('از طرح اتاق تا خرید وسایلش')}</h1>
          <p>{copy('اقامتگاه سپیدار · نمونهٔ طراحی هما')}</p>
        </div>
        <div className="studio-sample-modes" role="group" aria-label={copy('نمای طرح')}>
          <button type="button" aria-pressed={compare} onClick={() => setCompare(true)}>{copy('قبل و بعد')}</button>
          <button type="button" aria-pressed={!compare} onClick={() => setCompare(false)}>{copy('وسایل پیشنهادی')}</button>
        </div>
        <div className="studio-sample-photo">
          {compare ? <BeforeAfterSlider beforeImage={before} afterImage={after} mobileVariant={false}
            initialPosition={58} labels={{ before: copy('قبل'), after: copy('طرح هما') }} /> : <>
            <img src={after} alt={copy('نمونهٔ طراحی اتاق چوبی با هما')} />
            {featuredDesignShopProducts.map((item, index) => (
              <button key={item.id} type="button" className="studio-sample-pin"
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                aria-label={copy(item.name)} aria-pressed={selected === index} onClick={() => setSelected(index)}>
                <Plus size={16} aria-hidden="true" />
              </button>
            ))}
          </>}
        </div>
        {!compare && <a className="studio-sample-product" href={product.url} target="_blank" rel="noopener noreferrer">
          <img src={product.image} alt="" />
          <div>
            <span>{copy(product.seller)} · {copy(product.inDesign ? 'در این طرح' : 'گزینهٔ مشابه')}</span>
            <strong>{copy(product.name)}</strong>
            <small>{price}</small>
          </div>
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>}
        <div className="studio-welcome-actions">
          <Link className="studio-welcome-primary" to="/studio?view=photo"><Camera size={19} />{copy('روی خونهٔ من امتحان کن')}</Link>
        </div>
      </section>
    </main>
  );
}
