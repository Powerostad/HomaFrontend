import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { apiGet, apiPost } from '@/utils/apiClient';
import { BEDROOM_EDIT_CODE, recordCampaignVisit } from '@/analytics/campaignMeasurement';
import { Button } from '@/components/ui/button';
import './bedroom-edit-wireframe.css';

type CampaignTerms = {
  state: 'invited' | 'open' | 'paused' | 'full' | 'ended';
  capacity: number;
  remaining: number;
  can_buy: boolean;
  waitlist_available: boolean;
  price_irr: number;
  initial_designs: number;
  revisions: number;
  searches: number;
  revision_days: number;
  satisfaction_hours: number;
  system_warranty_days: number;
  access_months: number;
};

const endpoint = '/recommendations/chat/campaigns/' + BEDROOM_EDIT_CODE + '/';
const checkout = '/studio?view=credits&plan=' + BEDROOM_EDIT_CODE;
const stateCopy = {
  invited: 'پذیرش این مرحله با دعوت انجام می‌شود.',
  open: 'دسترسی زودهنگام فعال است.',
  paused: 'پذیرش سفارش جدید موقتاً متوقف است.',
  full: 'ظرفیت این مرحله تکمیل شده است.',
  ended: 'دورهٔ دسترسی زودهنگام پایان یافته است.',
};

export default function BedroomEditPage() {
  const { siteText: copy, siteDirection, siteLocale } = useSiteTranslation();
  const { isLoggedIn, isInitialized } = useAuth();
  const [offer, setOffer] = useState<CampaignTerms>();
  const [unavailable, setUnavailable] = useState(false);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [waiting, setWaiting] = useState<'idle' | 'pending' | 'done' | 'error'>('idle');

  useEffect(() => {
    if (!isInitialized) return;
    let current = true;
    setOffer(undefined);
    setUnavailable(false);
    void apiGet<CampaignTerms>(endpoint, undefined, { skipAuth: !isLoggedIn }).then(result => {
      if (!current) return;
      setOffer(result.success ? result.data : undefined);
      setUnavailable(!result.success || !result.data);
    });
    return () => { current = false; };
  }, [isInitialized, isLoggedIn]);

  const number = new Intl.NumberFormat(siteLocale());
  const quantity = (amount: number) => number.format(amount);
  const inviteLogin = offer?.state === 'invited' && !isLoggedIn;

  async function joinWaitlist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || waiting === 'pending') return;
    setWaiting('pending');
    const result = await apiPost(endpoint + 'waitlist/', { email, consent }, { skipAuth: true });
    setWaiting(result.success ? 'done' : 'error');
  }

  return <main className="bedroom-edit-wireframe" dir={siteDirection()}>
    <section className="bedroom-edit-intro" aria-labelledby="bedroom-intro">
      <div>
        <p className="bedroom-edit-name" lang="en">The Bedroom Edit</p>
        <h1 id="bedroom-intro">{copy('از اتاقی که داری، به اتاقی که دوست داری.')}</h1>
        <p>{copy('روی عکس اتاق خودت طراحی بگیر و وسایل پیشنهادی را از فروشنده‌های واقعی پیدا کن.')}</p>
        <Button asChild><a href="#bedroom-package">{copy('دیدن قیمت و شرایط بسته')}</a></Button>
      </div>
      <figure className="bedroom-edit-sample" aria-labelledby="bedroom-sample-caption">
        <div className="bedroom-edit-sample-pair"><span>{copy('فضای اولیه')}</span><span>{copy('طرح هما')}</span></div>
        <figcaption id="bedroom-sample-caption">{copy('نمونهٔ قابل انتشار در انتظار بازبینی است.')}</figcaption>
      </figure>
    </section>
    <section aria-labelledby="bedroom-products">
      <h2 id="bedroom-products">{copy('چیزی که در طرح می‌بینی، از کجا تهیه می‌شود؟')}</h2>
      <p>{copy('کنار طرح، نام فروشنده و لینک وسایل پیشنهادی را می‌بینی. خرید وسایل اختیاری و مستقیم از فروشنده است.')}</p>
      <Link to="/#design-to-shop" onClick={() => { void recordCampaignVisit('sample'); }}>
        {copy('دیدن نمونهٔ عمومی طراحی و خرید هما')}
      </Link>
    </section>
    <section aria-labelledby="bedroom-method">
      <h2 id="bedroom-method">{copy('هما چطور کار می‌کند؟')}</h2>
      <ol>
        <li>{copy('یک عکس روشن از اتاقت بفرست و بگو چه چیزهایی بمانند.')}</li>
        <li>{copy('طراحی اتاقت را با در نظر گرفتن خواسته‌ها و بودجه‌ات ببین.')}</li>
        <li>{copy('وسایل را بررسی کن و اگر خواستی، طرح یا پیشنهادها را اصلاح کن.')}</li>
      </ol>
    </section>
    <section id="bedroom-package" className="bedroom-edit-package" aria-labelledby="bedroom-package-title">
      <h2 id="bedroom-package-title">{copy('دسترسی زودهنگام طراحی اتاق خواب')}</h2>
      {offer ? <>
        <p role="status">{copy(stateCopy[offer.state])}</p>
        <p>{copy('ظرفیت کمپین {{count}} پروژه', { count: quantity(offer.capacity) })}
          {offer.state === 'open' && <>{' · '}{copy('{{count}} جای قابل رزرو', { count: quantity(offer.remaining) })}</>}</p>
        <p className="bedroom-edit-price">{copy('{{price}} تومان', { price: quantity(offer.price_irr / 10) })}</p>
        <p>{copy('این مبلغ هزینهٔ خدمات طراحی است. هزینهٔ وسایل جداگانه به فروشنده پرداخت می‌شود.')}</p>
        <ul>
          <li>{copy('{{count}} طراحی اولیه', { count: quantity(offer.initial_designs) })}</li>
          <li>{copy('{{count}} رندر اصلاحی موفق', { count: quantity(offer.revisions) })}</li>
          <li>{copy('{{count}} جست‌وجوی موفق جایگزین', { count: quantity(offer.searches) })}</li>
          <li>{copy('{{count}} روز فرصت اصلاح از تحویل اولیه', { count: quantity(offer.revision_days) })}</li>
          <li>{copy('{{count}} ساعت ضمانت رضایت اولیه از تحویل', { count: quantity(offer.satisfaction_hours) })}</li>
          <li>{copy('{{count}} روز ضمانت عملکرد سیستم', { count: quantity(offer.system_warranty_days) })}</li>
          <li>{copy('{{count}} ماه دسترسی به خروجی پس از تحویل', { count: quantity(offer.access_months) })}</li>
        </ul>
        <p>{copy('خطای فنی از سهمیه کم نمی‌کند. اگر نقص مطابق شرایط ضمانت احراز شود، هما آن را بررسی و بازیابی می‌کند. در صورت رفع‌نشدن نقص پس از بازیابی، هزینهٔ خدمات طبق شرایط مسترد می‌شود.')}</p>
        {(offer.can_buy || inviteLogin) && <Button asChild>
          <Link to={checkout}>{copy(inviteLogin ? 'ورود برای بررسی دعوت' : 'طراحی اتاقم رو شروع کنم')}</Link>
        </Button>}
        {offer.state === 'open' && !offer.can_buy && <p>{copy('خرید فعلاً در دسترس نیست.')}</p>}
      </> : <p role="status">{copy(unavailable ? 'اطلاعات بسته فعلاً در دسترس نیست.' : 'در حال دریافت شرایط بسته…')}</p>}
    </section>
    {offer?.waitlist_available && <section aria-labelledby="bedroom-waitlist">
      <h2 id="bedroom-waitlist">{copy('فهرست انتظار')}</h2>
      {waiting === 'done' ? <p role="status">{copy('درخواست فهرست انتظار ثبت شد.')}</p> : <form onSubmit={joinWaitlist}>
        <label htmlFor="bedroom-email">{copy('ایمیل')}</label>
        <input id="bedroom-email" type="email" autoComplete="email" maxLength={254} required
          value={email} onChange={event => setEmail(event.target.value)} />
        <label className="bedroom-edit-consent">
          <input type="checkbox" required checked={consent} onChange={event => setConsent(event.target.checked)} />
          {copy('موافقم هما فقط دربارهٔ پذیرش همین کمپین با من تماس بگیرد.')}
        </label>
        <Button type="submit" disabled={!consent || waiting === 'pending'}>{copy('ثبت در فهرست انتظار')}</Button>
        {waiting === 'error' && <p role="alert">{copy('ثبت انجام نشد. دوباره تلاش کن.')}</p>}
      </form>}
    </section>}
    <section aria-labelledby="bedroom-support">
      <h2 id="bedroom-support">{copy('راهنما و پشتیبانی')}</h2>
      <p><Link to="/support">{copy('راهنمای پشتیبانی هما')}</Link>{' · '}
        <Link to="/terms">{copy('شرایط استفاده')}</Link>{' · '}
        <Link to="/studio/projects">{copy('پروژه‌های من')}</Link></p>
    </section>
  </main>;
}

