import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { apiGet, apiPost } from '@/utils/apiClient';

const endpoint = '/payments/zibal';
type Offer = { code: string; price_irr: number; credits: number; balance: number };
type Receipt = { status: string; credits: number; balance?: number };
type Payment = { payment_url: string };

export function StudioCreditPurchase() {
  const { siteText: copy, siteLocale } = useSiteTranslation();
  const [params] = useSearchParams();
  const purchaseId = params.get('creditPurchase');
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
  const pending = useRef(false);
  const number = new Intl.NumberFormat(siteLocale());

  useEffect(() => {
    const controller = new AbortController();
    setReceipt(undefined);
    setLoadingOffer(true);
    void apiGet<Offer>(endpoint + '/offer/', undefined, { signal: controller.signal }).then(response => {
      if (!controller.signal.aborted) {
        setOffer(response.success ? response.data : undefined);
        setLoadingOffer(false);
      }
    });
    if (statusPath) {
      void apiGet<Receipt>(statusPath, undefined, { signal: controller.signal }).then(response => {
        if (!controller.signal.aborted) setReceipt(response.success && response.data ? response.data : { status: 'unknown', credits: 0 });
      });
    } else if (purchaseId) setReceipt({ status: 'unknown', credits: 0 });
    return () => controller.abort();
  }, [purchaseId, statusPath]);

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

  if (!offer && !purchaseId && loadingOffer) return null;
  return (
    <section className="mx-auto max-w-3xl px-4 py-3 text-sm" aria-label={copy('خرید اعتبار طراحی')}>
      {!offer && !purchaseId && <p role="status">{copy('خرید اعتبار فعلاً در دسترس نیست.')}</p>}
      {purchaseId && !receipt && <p role="status">{copy('در حال بررسی وضعیت پرداخت…')}</p>}
      {receipt && (
        <p role="status" className="mb-3">
          {receipt.status === 'paid'
            ? copy('{{count}} اعتبار به حساب اضافه شد.', { count: number.format(receipt.credits) })
            : copy('پرداخت تأیید نشده است. اگر مبلغ کسر شده، وضعیت را با پشتیبانی پیگیری کن.')}
        </p>
      )}
      {canRetryReceipt && (
        <Button type="button" variant="outline" onClick={retryReceipt} disabled={checkingReceipt}>
          {copy(checkingReceipt ? 'در حال بررسی وضعیت پرداخت…' : 'بررسی دوبارهٔ پرداخت')}
        </Button>
      )}
      {offer && !canRetryReceipt && (!purchaseId || receipt) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-default p-4">
          <div>
            <p>{copy('موجودی اعتبار: {{count}}', { count: number.format(receipt?.balance ?? offer.balance) })}</p>
            <p className="mt-1 font-medium">{copy('{{count}} اعتبار طراحی', { count: number.format(offer.credits) })} · {copy('{{price}} تومان', { price: number.format(offer.price_irr / 10) })}</p>
            <p className="mt-1 text-content-secondary">{copy('برای شروع هر پروژه یک اعتبار طراحی مصرف می‌شود.')}</p>
          </div>
          <Button type="button" onClick={buy} disabled={paying}>
            {copy(paying ? 'در حال اتصال به درگاه…' : 'خرید اعتبار طراحی')}
          </Button>
        </div>
      )}
      {error && <p role="alert" className="mt-2">{copy(error)}</p>}
    </section>
  );
}
