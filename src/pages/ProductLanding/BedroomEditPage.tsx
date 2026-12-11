import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { apiDelete, apiGet, apiPost } from '@/utils/apiClient';
import { recordCampaignVisit } from '@/analytics/campaignMeasurement';
import { Button } from '@/components/ui/button';
import { AuthModal } from '@/components/AuthModal';
import { campaignCheckout, campaignEndpoint, campaignOrderLabel, campaignOrderLink, campaignRooms,
  campaignStateCopy, isCampaignRoom, loadCampaignOffer, type CampaignOffer, type CampaignRoom } from '@/services/campaignAdmission';
import './bedroom-edit-wireframe.css';

type Waitlist = { phone_verified: boolean; subscribed: boolean; room_type: CampaignRoom | null };
const waitlistEndpoint = campaignEndpoint + 'waitlist/';

export default function BedroomEditPage() {
  const { siteText: copy, siteDirection, siteLocale } = useSiteTranslation();
  const { isLoggedIn, isInitialized, user, login } = useAuth();
  const [params] = useSearchParams();
  const requestedRoom = params.get('room');
  const [offer, setOffer] = useState<CampaignOffer>();
  const [unavailable, setUnavailable] = useState(false);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [waiting, setWaiting] = useState<'idle' | 'pending' | 'done' | 'error'>('idle');
  const [waitlist, setWaitlist] = useState<Waitlist>();
  const [room, setRoom] = useState<CampaignRoom>(isCampaignRoom(requestedRoom) ? requestedRoom : 'bedroom');
  const [authOpen, setAuthOpen] = useState(false);
  const [authAttempt, setAuthAttempt] = useState(0);
  const [phoneMismatch, setPhoneMismatch] = useState(false);

  useEffect(() => {
    if (!isInitialized) return;
    const request = new AbortController();
    setUnavailable(false);
    void loadCampaignOffer(request.signal, isLoggedIn).then(result => {
      if (request.signal.aborted) return;
      setOffer(result.success ? result.data : undefined);
      setUnavailable(!result.success || !result.data);
    });
    return () => request.abort();
  }, [isInitialized, isLoggedIn, user?.id, authAttempt, waitlist?.subscribed]);

  useEffect(() => {
    if (!isInitialized || !isLoggedIn) { setWaitlist(undefined); return; }
    const request = new AbortController();
    void apiGet<Waitlist>(waitlistEndpoint, undefined, { signal: request.signal }).then(result => {
      if (!request.signal.aborted && result.success) setWaitlist(result.data);
    });
    return () => request.abort();
  }, [isInitialized, isLoggedIn, user?.id, authAttempt]);

  useEffect(() => {
    if (offer?.waitlist_available && location.hash === '#bedroom-waitlist') {
      document.getElementById('bedroom-waitlist')?.scrollIntoView?.({ block: 'start' });
    }
  }, [offer?.waitlist_available, requestedRoom]);

  const number = new Intl.NumberFormat(siteLocale());
  const quantity = (amount: number) => number.format(amount);
  const inviteLogin = offer?.state === 'invited' && !isLoggedIn;
  const forBedroom = !requestedRoom || requestedRoom === 'bedroom';
  const phoneFlow = !!offer?.admission_active || isCampaignRoom(requestedRoom);

  async function joinWaitlist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || waiting === 'pending') return;
    setWaiting('pending');
    if (phoneFlow) {
      const visit = await recordCampaignVisit('landing');
      const result = await apiPost<Waitlist>(waitlistEndpoint, {
        consent, room_type: room, ...(visit ? { campaign_visit: visit } : {}),
      });
      if (result.success && result.data) {
        setWaitlist(result.data);
        setConsent(false);
      }
      setWaiting(result.success ? 'done' : 'error');
      return;
    }
    const result = await apiPost(waitlistEndpoint, { email, consent }, { skipAuth: true });
    setWaiting(result.success ? 'done' : 'error');
  }

  async function withdraw() {
    setWaiting('pending');
    const result = await apiDelete<Waitlist>(waitlistEndpoint);
    if (result.success) setWaitlist(result.data);
    setWaiting(result.success ? 'idle' : 'error');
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
        <p role="status">{copy(campaignStateCopy[offer.state])}</p>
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
        {isLoggedIn && offer.order && <Button asChild>
          <Link to={campaignOrderLink(offer.order)}>{copy(campaignOrderLabel(offer.order))}</Link>
        </Button>}
        {!offer.order && forBedroom && (offer.can_buy || inviteLogin) && <Button asChild>
          <Link to={campaignCheckout}>{copy(inviteLogin ? 'ورود برای بررسی دعوت' : 'طراحی اتاقم رو شروع کنم')}</Link>
        </Button>}
        {offer.invitation === 'expired' && !offer.order && <p>{copy('مهلت دعوتت گذشته است. درخواستت در فهرست انتظار باقی می‌ماند.')}</p>}
        {offer.state === 'open' && !offer.can_buy && !offer.order && <p>{copy('خرید فعلاً در دسترس نیست.')}</p>}
      </> : <p role="status">{copy(unavailable ? 'اطلاعات بسته فعلاً در دسترس نیست.' : 'در حال دریافت شرایط بسته…')}</p>}
    </section>
    {(offer?.waitlist_available || waitlist?.subscribed) && <section aria-labelledby="bedroom-waitlist">
      <h2 id="bedroom-waitlist">{copy('فهرست انتظار')}</h2>
      {phoneFlow ? waitlist?.subscribed ? <div>
        <p role="status">{copy('درخواست فهرست انتظار ثبت شد.')} {' '}
          {copy(campaignRooms.find(([id]) => id === waitlist.room_type)?.[1] ?? '')}</p>
        <Button type="button" variant="outline" disabled={waiting === 'pending'} onClick={() => { void withdraw(); }}>
          {copy('لغو رضایت تماس')}
        </Button>
      </div> : <form onSubmit={joinWaitlist}>
        <label htmlFor="bedroom-room">{copy('نوع فضا')}</label>
        <select id="bedroom-room" value={room} onChange={event => {
          if (isCampaignRoom(event.target.value)) setRoom(event.target.value);
        }}>
          {campaignRooms.map(([id, label]) => <option value={id} key={id}>{copy(label)}</option>)}
        </select>
        <label className="bedroom-edit-consent">
          <input type="checkbox" required checked={consent} onChange={event => setConsent(event.target.checked)} />
          {copy('موافقم هما فقط دربارهٔ دسترسی طراحی این فضا با من تماس بگیرد.')}
        </label>
        {waitlist?.phone_verified
          ? <Button type="submit" disabled={!consent || waiting === 'pending'}>{copy('ثبت در فهرست انتظار')}</Button>
          : <Button type="button" onClick={() => { setPhoneMismatch(false); setAuthOpen(true); }}>{copy('تأیید شمارهٔ همراه')}</Button>}
        {phoneMismatch && <p role="alert">{copy('شمارهٔ همراه همین حساب را تأیید کن.')}</p>}
      </form> : waiting === 'done' ? <p role="status">{copy('درخواست فهرست انتظار ثبت شد.')}</p> : <form onSubmit={joinWaitlist}>
        <label htmlFor="bedroom-email">{copy('ایمیل')}</label>
        <input id="bedroom-email" type="email" autoComplete="email" maxLength={254} required
          value={email} onChange={event => setEmail(event.target.value)} />
        <label className="bedroom-edit-consent">
          <input type="checkbox" required checked={consent} onChange={event => setConsent(event.target.checked)} />
          {copy('موافقم هما فقط دربارهٔ پذیرش همین کمپین با من تماس بگیرد.')}
        </label>
        <Button type="submit" disabled={!consent || waiting === 'pending'}>{copy('ثبت در فهرست انتظار')}</Button>
      </form>}
      {waiting === 'error' && <p role="alert">{copy('تغییر فهرست انتظار ثبت نشد. دوباره تلاش کن.')}</p>}
    </section>}
    <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} verifyPhone editorial
      onSuccess={(account, tokens) => {
        if (user && account.id !== user.id) setPhoneMismatch(true);
        else { login(account, tokens); setAuthAttempt(attempt => attempt + 1); }
        setAuthOpen(false);
      }} />
    <section aria-labelledby="bedroom-support">
      <h2 id="bedroom-support">{copy('راهنما و پشتیبانی')}</h2>
      <p><Link to="/support">{copy('راهنمای پشتیبانی هما')}</Link>{' · '}
        <Link to="/terms">{copy('شرایط استفاده')}</Link>{' · '}
        <Link to="/studio/projects">{copy('پروژه‌های من')}</Link></p>
    </section>
  </main>;
}

