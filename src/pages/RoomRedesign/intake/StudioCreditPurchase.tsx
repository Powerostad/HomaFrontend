import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock3, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { apiGet, apiPost } from '@/utils/apiClient';
import './studio-credit-purchase.css';

const endpoint = '/payments/zibal';
type Offer = { code: string; price_irr: number; credits: number; balance: number };
type Receipt = {
  status: string;
  credits: number;
  balance?: number;
  price_irr?: number;
  reference?: string | null;
  paid_at?: string | null;
};
type Payment = { payment_url: string };

export function StudioCreditPurchase({ fullPage = false, requiresSignIn = false }: {
  fullPage?: boolean;
  requiresSignIn?: boolean;
} = {}) {
  const [params] = useSearchParams();
  const purchaseId = params.get('creditPurchase');
  const receiptEndpoint = params.get('paymentGateway') === 'zibal' ? endpoint : '/payments/sizpay';
  return <CreditPurchaseContent key={JSON.stringify([purchaseId, receiptEndpoint, requiresSignIn])}
    {...{ fullPage, requiresSignIn, purchaseId, receiptEndpoint }} />;
}

function CreditPurchaseContent({ fullPage, requiresSignIn, purchaseId, receiptEndpoint }: {
  fullPage: boolean;
  requiresSignIn: boolean;
  purchaseId: string | null;
  receiptEndpoint: string;
}) {
  const { siteText: copy, siteDirection, siteLocale } = useSiteTranslation();
  const isReceipt = purchaseId !== null;
  const [offer, setOffer] = useState<Offer>();
  const [receipt, setReceipt] = useState<Receipt>();
  const [receiptLookupFailed, setReceiptLookupFailed] = useState(false);
  const [receiptAttempt, setReceiptAttempt] = useState(0);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [loadingOffer, setLoadingOffer] = useState(true);
  const [checkingReceipt, setCheckingReceipt] = useState(false);
  const statusPath = purchaseId && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(purchaseId)
    ? receiptEndpoint + '/status/' + purchaseId + '/' : null;
  const showLookupRetry = !!statusPath && (receiptLookupFailed || (receiptAttempt > 0 && !receipt));
  const canVerifyPayment = receiptEndpoint === endpoint && !!statusPath && receipt?.status === 'pending';
  const paid = receipt?.status === 'paid';
  const pending = useRef(false);
  const number = new Intl.NumberFormat(siteLocale());
  const formatPrice = (value: number) => copy('{{price}} تومان', { price: number.format(value / 10) });

  useEffect(() => {
    if (requiresSignIn || isReceipt) return;
    const controller = new AbortController();
    void apiGet<Offer>(endpoint + '/offer/', undefined, { signal: controller.signal }).then(response => {
      if (!controller.signal.aborted) {
        setOffer(response.success ? response.data : undefined);
        setLoadingOffer(false);
      }
    });
    return () => controller.abort();
  }, [isReceipt, requiresSignIn]);

  useEffect(() => {
    if (requiresSignIn || !statusPath) return;
    const controller = new AbortController();
    void apiGet<Receipt>(statusPath, undefined, { signal: controller.signal }).then(response => {
      if (controller.signal.aborted) return;
      if (response.success && response.data) setReceipt(response.data);
      else setReceiptLookupFailed(true);
    }).catch(() => {
      if (!controller.signal.aborted) setReceiptLookupFailed(true);
    });
    return () => controller.abort();
  }, [receiptAttempt, requiresSignIn, statusPath]);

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
    const result = await apiPost<Payment>(endpoint + '/checkout/', { code, price_irr, credits });
    if (!result.data || !/^https:\/\/gateway\.zibal\.ir\/start\/[1-9][0-9]{0,19}$/.test(result.data.payment_url)) {
      pending.current = false;
      setPaying(false);
      if (result.statusCode === 409) {
        setOffer((await apiGet<Offer>(endpoint + '/offer/')).data);
        setError('مشخصات بسته تغییر کرده. قیمت و تعداد اعتبار جدید را بررسی کن.');
      } else setError('درگاه پرداخت باز نشد. دوباره امتحان کن.');
      return;
    }
    const link = document.createElement('a');
    link.href = result.data.payment_url;
    document.body.append(link);
    link.click();
    link.remove();
  }

  function retryLookup() {
    setReceiptLookupFailed(false);
    setReceiptAttempt(attempt => attempt + 1);
  }

  async function verifyPayment() {
    if (!statusPath || !canVerifyPayment || checkingReceipt) return;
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
  const heading = copy(isReceipt ? 'رسید پرداخت' : 'خرید اعتبار طراحی');
  const paidAt = receipt?.paid_at ? new Date(receipt.paid_at) : undefined;
  const loadingReceipt = !!statusPath && !receipt && !receiptLookupFailed;
  const StatusIcon = paid ? Check : canVerifyPayment || loadingReceipt ? Clock3 : X;
  const content = (
    <section className="scp-card" aria-label={heading} aria-busy={paying || checkingReceipt}>
      {requiresSignIn ? <p className="scp-muted">{copy(isReceipt
        ? 'برای مشاهدهٔ رسید، وارد حساب هما شو.'
        : 'برای بررسی سفارش و پرداخت، وارد حساب هما شو.')}</p> : isReceipt ? (
        <>
          <div className="scp-receipt-status" data-status={paid ? 'paid' : 'other'} role="status">
            <span className="scp-state-icon"><StatusIcon size={19} aria-hidden="true" /></span>
            <h2>{copy(!statusPath ? 'خطا در دریافت اطلاعات'
              : receiptLookupFailed ? 'وضعیت پرداخت بررسی نشد. دوباره تلاش کن.'
              : loadingReceipt ? 'در حال بررسی وضعیت پرداخت…' : paid ? 'پرداخت تأیید شد'
              : canVerifyPayment ? 'در انتظار تأیید پرداخت' : 'پرداخت تأیید نشده است')}</h2>
            {receipt && <p className="scp-muted">{paid
              ? copy('{{count}} اعتبار به حساب اضافه شد.', { count: number.format(receipt.credits) })
              : copy(canVerifyPayment ? 'اگر پرداخت را انجام داده‌ای، وضعیت را دوباره بررسی کن.'
                : 'اگر مبلغی کسر شده، وضعیت را با پشتیبانی پیگیری کن.')}</p>}
          </div>
          {paid && receipt && (
            <dl className="scp-details">
              {receipt.price_irr !== undefined && <div><dt>{copy('مبلغ پرداختی')}</dt><dd>{formatPrice(receipt.price_irr)}</dd></div>}
              {receipt.balance !== undefined && <div><dt>{copy('موجودی اعتبار')}</dt><dd>{copy('{{count}} اعتبار', { count: number.format(receipt.balance) })}</dd></div>}
              {receipt.reference && <div><dt>{copy('شماره پیگیری زیبال')}</dt><dd><bdi>{receipt.reference}</bdi></dd></div>}
              {paidAt && !Number.isNaN(paidAt.getTime()) && <div>
                <dt>{copy('زمان پرداخت')}</dt>
                <dd><time dateTime={paidAt.toISOString()}>{new Intl.DateTimeFormat(siteLocale(), {
                  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran',
                }).format(paidAt)}</time></dd>
              </div>}
            </dl>
          )}
          {showLookupRetry || canVerifyPayment ? (
            <Button type="button" className="scp-action" onClick={showLookupRetry ? retryLookup : verifyPayment} disabled={checkingReceipt || loadingReceipt}>
              {copy(checkingReceipt || loadingReceipt ? 'در حال بررسی وضعیت پرداخت…' : 'بررسی دوبارهٔ پرداخت')}
            </Button>
          ) : !statusPath ? (
            <Button asChild className="scp-action">
              <Link to="/studio">{copy('بازگشت به استودیو')} <Next size={16} aria-hidden="true" /></Link>
            </Button>
          ) : receipt && (
            <Button asChild className="scp-action">
              <Link to={paid ? '/studio' : '/studio?view=credits'}>
                {copy(paid ? 'ادامه در استودیو' : 'بازگشت به خرید اعتبار')} <Next size={16} aria-hidden="true" />
              </Link>
            </Button>
          )}
        </>
      ) : offer ? (
        <>
          <h2>{copy(offer.code === 'homa-web-starter' ? 'بستهٔ استارتر' : 'بستهٔ اعتبار طراحی')}</h2>
          <p className="scp-credit-count">{copy('{{count}} اعتبار طراحی', { count: number.format(offer.credits) })}</p>
          <p className="scp-muted">{copy('برای شروع هر پروژه یک اعتبار طراحی مصرف می‌شود.')}</p>
          <dl className="scp-details">
            <div><dt>{copy('موجودی اعتبار')}</dt><dd>{copy('{{count}} اعتبار', { count: number.format(offer.balance) })}</dd></div>
            <div><dt>{copy('مبلغ قابل پرداخت')}</dt><dd className="scp-price">{formatPrice(offer.price_irr)}</dd></div>
          </dl>
          <Button type="button" className="scp-action" onClick={buy} disabled={paying}>
            {copy(paying ? 'در حال اتصال به درگاه…' : 'پرداخت با زیبال')} <Next size={16} aria-hidden="true" />
          </Button>
        </>
      ) : <p role="status" className="scp-muted">{copy(loadingOffer ? 'در حال دریافت بستهٔ طراحی…' : 'خرید اعتبار فعلاً در دسترس نیست.')}</p>}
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
