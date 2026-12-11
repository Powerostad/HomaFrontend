import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock3, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { BEDROOM_EDIT_CODE, BEDROOM_EDIT_PATH, recordCampaignVisit } from '@/analytics/campaignMeasurement';
import { apiGet, apiPost } from '@/utils/apiClient';
import { campaignOrderLabel, campaignOrderLink, type CampaignOrder } from '@/services/campaignAdmission';
import './studio-credit-purchase.css';

const endpoint = '/payments/zibal';
type Offer = { code: string; price_irr: number; credits: number; balance: number; service_package?: boolean; order?: CampaignOrder };
type Receipt = {
  status: string;
  service?: string;
  session_id?: string | null;
  credits: number;
  balance?: number;
  price_irr?: number;
  reference?: string | null;
  paid_at?: string | null;
  payment_url?: string;
};
type Payment = { payment_url?: string; purchase_id?: string };
const zibalPaymentUrl = /^https:\/\/gateway\.zibal\.ir\/start\/[1-9][0-9]{0,19}$/;

export function StudioCreditPurchase({ fullPage = false, requiresSignIn = false }: {
  fullPage?: boolean;
  requiresSignIn?: boolean;
} = {}) {
  const { siteText: copy, siteDirection, siteLocale } = useSiteTranslation();
  const [params, setParams] = useSearchParams();
  const purchaseId = params.get('creditPurchase');
  const selectedPlan = params.get('plan');
  const offerPath = endpoint + '/offer/' + (selectedPlan ? '?plan=' + encodeURIComponent(selectedPlan) : '');
  const receiptEndpoint = params.get('paymentGateway') === 'zibal' ? endpoint : '/payments/sizpay';
  const [offer, setOffer] = useState<Offer>();
  const [receipt, setReceipt] = useState<Receipt>();
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [loadingOffer, setLoadingOffer] = useState(true);
  const [checkingReceipt, setCheckingReceipt] = useState(false);
  const statusPath = purchaseId && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(purchaseId)
    ? receiptEndpoint + '/status/' + purchaseId + '/' : null;
  const canRetryReceipt = receiptEndpoint === endpoint && !!statusPath && receipt?.status === 'pending';
  const resumePayment = canRetryReceipt && receipt?.payment_url && zibalPaymentUrl.test(receipt.payment_url) ? receipt.payment_url : null;
  const refunded = receipt?.service === 'refunded';
  const paid = receipt?.status === 'paid' && !refunded;
  const studioDestination = receipt?.service && purchaseId
    ? receipt.session_id ? `/studio/chat/${receipt.session_id}` : `/studio?view=design&service_purchase=${purchaseId}`
    : '/studio';
  const pending = useRef(false);
  const number = new Intl.NumberFormat(siteLocale());
  const formatPrice = (value: number) => copy('{{price}} تومان', { price: number.format(value / 10) });

  useEffect(() => {
    if (requiresSignIn) return;
    const controller = new AbortController();
    setReceipt(undefined);
    setError('');
    if (!purchaseId) {
      setLoadingOffer(true);
      setOffer(undefined);
      void apiGet<Offer>(offerPath, undefined, { signal: controller.signal }).then(response => {
        if (!controller.signal.aborted) {
          setOffer(response.success ? response.data : undefined);
          setLoadingOffer(false);
        }
      });
    }
    if (statusPath) {
      void apiGet<Receipt>(statusPath, undefined, { signal: controller.signal }).then(response => {
        if (!controller.signal.aborted) setReceipt(response.success && response.data ? response.data : { status: 'unknown', credits: 0 });
      });
    } else if (purchaseId) setReceipt({ status: 'unknown', credits: 0 });
    return () => controller.abort();
  }, [purchaseId, statusPath, requiresSignIn, offerPath]);

  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      pending.current = false;
      setPaying(false);
    };
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  async function buy() {
    if (!offer || pending.current) return;
    pending.current = true;
    setPaying(true);
    setError('');
    const { code, price_irr, credits } = offer;
    const visit = offer.service_package ? await Promise.race([
      recordCampaignVisit('checkout'),
      new Promise<undefined>(resolve => window.setTimeout(resolve, 200)),
    ]) : undefined;
    const result = await apiPost<Payment>(endpoint + '/checkout/', {
      code, price_irr, credits, ...(visit ? { campaign_visit: visit } : {}),
    });
    if (result.data?.purchase_id) {
      pending.current = false;
      setPaying(false);
      setParams({ paymentGateway: 'zibal', creditPurchase: result.data.purchase_id });
      return;
    }
    if (!result.data?.payment_url || !zibalPaymentUrl.test(result.data.payment_url)) {
      pending.current = false;
      setPaying(false);
      if (result.statusCode === 409) {
        setOffer((await apiGet<Offer>(offerPath)).data);
        setError(offer.service_package && result.error ? result.error : 'مشخصات بسته تغییر کرده. قیمت و تعداد اعتبار جدید را بررسی کن.');
      } else setError('درگاه پرداخت باز نشد. دوباره امتحان کن.');
      return;
    }
    const link = document.createElement('a');
    link.href = result.data.payment_url;
    document.body.append(link);
    link.click();
    link.remove();
  }

  async function retryReceipt() {
    if (!statusPath || checkingReceipt) return;
    setCheckingReceipt(true);
    setError('');
    try {
      const response = await apiPost<Receipt>(statusPath, {});
      if (response.success && response.data) setReceipt(response.data);
      else setError('وضعیت پرداخت بررسی نشد. دوباره تلاش کن.');
    } finally {
      setCheckingReceipt(false);
    }
  }

  const direction = siteDirection();
  const Back = direction === 'rtl' ? ArrowRight : ArrowLeft;
  const Next = direction === 'rtl' ? ArrowLeft : ArrowRight;
  const heading = copy(purchaseId ? 'رسید پرداخت' : offer?.service_package ? 'خرید بسته طراحی' : 'خرید اعتبار طراحی');
  const paidAt = receipt?.paid_at ? new Date(receipt.paid_at) : undefined;
  const StatusIcon = paid ? Check : canRetryReceipt || !receipt ? Clock3 : X;
  const content = (
    <section className="scp-card" aria-label={heading} aria-busy={paying || checkingReceipt}>
      {requiresSignIn ? <p className="scp-muted">{copy('برای مشاهدهٔ خرید و رسید، وارد حساب هما شو.')}</p> : purchaseId ? (
        <>
          <div className="scp-receipt-status" data-status={paid ? 'paid' : 'other'} role="status">
            <span className="scp-state-icon"><StatusIcon size={19} aria-hidden="true" /></span>
            <h2>{copy(!receipt ? 'در حال بررسی وضعیت پرداخت…' : paid ? 'پرداخت تأیید شد'
               : refunded ? 'وجه مسترد شد' : canRetryReceipt ? 'در انتظار تأیید پرداخت' : 'پرداخت تأیید نشده است')}</h2>
            {receipt && <p className="scp-muted">{paid
              ? receipt.service ? copy('بسته طراحی برای یک پروژه فعال شد.') : copy('{{count}} اعتبار به حساب اضافه شد.', { count: number.format(receipt.credits) })
              : copy(canRetryReceipt ? 'اگر پرداخت را انجام داده‌ای، وضعیت را دوباره بررسی کن.'
                : 'اگر مبلغی کسر شده، وضعیت را با پشتیبانی پیگیری کن.')}</p>}
          </div>
          {paid && receipt && (
            <dl className="scp-details">
              {receipt.price_irr !== undefined && <div><dt>{copy('مبلغ پرداختی')}</dt><dd>{formatPrice(receipt.price_irr)}</dd></div>}
              {!receipt.service && receipt.balance !== undefined && <div><dt>{copy('موجودی اعتبار')}</dt><dd>{copy('{{count}} اعتبار', { count: number.format(receipt.balance) })}</dd></div>}
              {receipt.reference && <div><dt>{copy('شماره پیگیری زیبال')}</dt><dd><bdi>{receipt.reference}</bdi></dd></div>}
              {paidAt && !Number.isNaN(paidAt.getTime()) && <div>
                <dt>{copy('زمان پرداخت')}</dt>
                <dd><time dateTime={paidAt.toISOString()}>{new Intl.DateTimeFormat(siteLocale(), {
                  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran',
                }).format(paidAt)}</time></dd>
              </div>}
            </dl>
          )}
          {canRetryReceipt ? (
            <Button type="button" className="scp-action" onClick={retryReceipt} disabled={checkingReceipt}>
              {copy(checkingReceipt ? 'در حال بررسی وضعیت پرداخت…' : 'بررسی دوبارهٔ پرداخت')}
            </Button>
          ) : receipt && (
            <Button asChild className="scp-action">
              <Link to={paid || refunded && receipt.session_id ? studioDestination : '/studio?view=credits'}>
                {copy(refunded && receipt.session_id ? 'مشاهدهٔ طرح تحویل‌شده' : paid ? 'ادامه در استودیو' : 'بازگشت به خرید اعتبار')} <Next size={16} aria-hidden="true" />
              </Link>
            </Button>
          )}
          {resumePayment && <p><a href={resumePayment}>{copy('ادامهٔ همین پرداخت')}</a></p>}
        </>
      ) : offer ? (
        <>
          <h2>{copy(offer.service_package ? 'The Bedroom Edit' : offer.code === 'homa-web-starter' ? 'بستهٔ استارتر' : 'بستهٔ اعتبار طراحی')}</h2>
          <p className="scp-credit-count">{offer.service_package ? copy('بستهٔ طراحی یک اتاق خواب') : copy('{{count}} اعتبار طراحی', { count: number.format(offer.credits) })}</p>
          {!offer.service_package && <p className="scp-muted">{copy('برای شروع هر پروژه یک اعتبار طراحی مصرف می‌شود.')}</p>}
          <dl className="scp-details">
            {!offer.service_package && <div><dt>{copy('موجودی اعتبار')}</dt><dd>{copy('{{count}} اعتبار', { count: number.format(offer.balance) })}</dd></div>}
            <div><dt>{copy('مبلغ قابل پرداخت')}</dt><dd className="scp-price">{formatPrice(offer.price_irr)}</dd></div>
          </dl>
          {offer.order ? <Button asChild className="scp-action">
            <Link to={campaignOrderLink(offer.order)}>{copy(campaignOrderLabel(offer.order))}</Link>
          </Button> : <Button type="button" className="scp-action" onClick={buy} disabled={paying}>
            {copy(paying ? 'در حال اتصال به درگاه…' : 'پرداخت با زیبال')} <Next size={16} aria-hidden="true" />
          </Button>}
        </>
      ) : <div>
        <p role="status" className="scp-muted">{copy(loadingOffer ? 'در حال دریافت بستهٔ طراحی…' :
          selectedPlan === BEDROOM_EDIT_CODE ? 'خرید جدید بستهٔ اتاق خواب فعلاً در دسترس نیست.' : 'خرید اعتبار فعلاً در دسترس نیست.')}</p>
        {!loadingOffer && selectedPlan === BEDROOM_EDIT_CODE &&
          <Link to={BEDROOM_EDIT_PATH}>{copy('دیدن وضعیت و شرایط بستهٔ اتاق خواب')}</Link>}
      </div>}
      {error && <p role="alert" className="scp-error">{copy(error)}</p>}
    </section>
  );
  if (!fullPage) return content;
  return (
    <div className="scp-page" dir={direction}>
      <header className="scp-header">
        <Link to="/" className="scp-wordmark" aria-label={copy('صفحهٔ اصلی هما')}>HOMA</Link>
        <Link to="/studio" className="scp-back"><Back size={16} aria-hidden="true" />{copy('بازگشت به استودیو')}</Link>
      </header>
      <main className="scp-layout">
        <div className="scp-body">
          <h1>{heading}</h1>
          {content}
        </div>
        <div className="scp-photo">
          <img src="/images/design-to-shop/sepidar-cabin.webp" alt={copy('نمونهٔ طراحی اتاق کلبه با هما')} />
        </div>
      </main>
    </div>
  );
}
