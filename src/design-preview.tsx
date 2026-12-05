import { Image, RefreshCw } from 'lucide-react';
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';

import { BasketLine } from './components/basket/BasketLine';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader } from './components/ui/card';
import { Input } from './components/ui/input';
import { Field } from './components/ui/field';
import { ImageComparisonDialog } from './components/ui/image-comparison-dialog';
import { LoadingStatus, Spinner } from './components/ui/loading';
import { Progress } from './components/ui/progress';
import { StatePanel } from './components/ui/state-panel';
import i18n from './i18n/config';
import type { BasketItem } from './types/basket';
import './styles/globals.css';

const sample: BasketItem = {
  id: 'preview', product_id: 1, product_unique_link: 'preview', product_name: '', product_image_url: '',
  variant_id: null, variant_label: '', shop_id: 1, shop_name: '', quantity: 1, status: 'price_changed',
  snapshot_price_rial: 12000000, current_price_rial: 13000000, price_changed: true, line_total_rial: 12000000,
  source_context: 'explore', processed_image_id: null, redesign_session_id: null, session_item_id: null,
  gallery_submission_id: null, added_at: '', updated_at: '',
};

function DesignPreview() {
  const { t, i18n: locale } = useTranslation();
  const fa = locale.language !== 'en';
  const copy = (persian: string, english: string) => fa ? persian : english;
  const [failed, setFailed] = useState(true);
  const [roomy, setRoomy] = useState(false);
  const [item, setItem] = useState<BasketItem | null>(sample);
  const stateToggle = useRef<HTMLButtonElement>(null);
  const resetBasket = useRef<HTMLButtonElement>(null);
  const comparisonOpener = useRef<HTMLButtonElement>(null);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [fieldInvalid, setFieldInvalid] = useState(false);
  const [measured, setMeasured] = useState(true);

  function showEmpty() {
    stateToggle.current?.focus();
    setFailed(false);
  }

  function updateQuantity(_: string, quantity: number) {
    setItem((line) => line && { ...line, quantity, line_total_rial: quantity * line.snapshot_price_rial });
  }

  function acceptPrice() {
    resetBasket.current?.focus();
    setItem((line) => {
      if (!line || line.current_price_rial == null) return line;
      return { ...line, status: 'available', price_changed: false, snapshot_price_rial: line.current_price_rial,
        line_total_rial: line.quantity * line.current_price_rial };
    });
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-4 sm:p-8">
      <header className="grid gap-3">
        <h1 className="text-3xl font-bold">{copy('کتابخانهٔ رابط کاربری هما', 'HOMA UI catalog')}</h1>
        <p className="text-content-secondary">{copy('نمونه‌های تعاملی با دادهٔ آزمایشی', 'Interactive examples with fixture data')}</p>
        <div className="flex gap-2">
          <Button type="button" variant={fa ? 'default' : 'outline'} lang="fa" aria-pressed={fa} onClick={() => void i18n.changeLanguage('fa')}>فارسی</Button>
          <Button type="button" variant={fa ? 'outline' : 'default'} lang="en" aria-pressed={!fa} onClick={() => void i18n.changeLanguage('en')}>English</Button>
        </div>
      </header>
      <Card>
        <CardHeader><h2 className="font-semibold">{copy('کنترل‌های پایه', 'Primitives')}</h2></CardHeader>
        <CardContent className="grid gap-6">
          <div className="flex flex-wrap gap-2">
            <Button type="button">{copy('ادامه', 'Continue')}</Button>
            <Button type="button" variant="outline">{copy('انصراف', 'Cancel')}</Button>
            <Button type="button" disabled>{copy('غیرفعال', 'Disabled')}</Button>
          </div>
          <Field id="preview-name" label={copy('نام اتاق', 'Room name')}
            description={<p className="text-sm text-content-secondary">{copy('نامی کوتاه وارد کنید.', 'Enter a short name.')}</p>}
            error={fieldInvalid ? copy('نام اتاق را وارد کنید.', 'Enter the room name.') : undefined}>
            {(control) => <Input {...control} dir="auto" placeholder={copy('پذیرایی', 'Living room')} onChange={() => setFieldInvalid(false)} />}
          </Field>
          <Button type="button" variant="outline" className="justify-self-start" aria-pressed={fieldInvalid}
            onClick={() => setFieldInvalid((value) => !value)}>{copy('نمایش خطای فیلد', 'Show field error')}</Button>
          <ul className="flex flex-wrap gap-3 text-sm" dir="ltr">
            <li className="rounded-md border border-subtle bg-surface-page p-3">surface-page</li>
            <li className="rounded-md border border-subtle bg-surface-default p-3">surface-default</li>
            <li className="rounded-md bg-surface-muted p-3">surface-muted</li>
            <li className="rounded-md bg-interactive-primary p-3 text-content-inverse">interactive-primary</li>
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="font-semibold">{copy('وضعیت محتوا', 'Content states')}</h2></CardHeader>
        <CardContent className="grid gap-4">
          <Button ref={stateToggle} type="button" variant="outline" className="justify-self-start" aria-pressed={failed}
            onClick={() => setFailed((value) => !value)}>{copy('نمایش خطا', 'Show error')}</Button>
          {failed ? (
            <StatePanel heading="h3" tone="error" icon={RefreshCw} title={t('gallery.detail.loadError')}
              description={t('gallery.detail.loadErrorDescription')}
              actions={<>
                <Button type="button" variant="outline" onClick={showEmpty}>{t('gallery.detail.backToGallery')}</Button>
                <Button type="button" onClick={showEmpty}>{t('common.retry')}</Button>
              </>} />
          ) : (
            <StatePanel heading="h3" icon={Image} title={t('gallery.noImages')}
              description={t('gallery.emptyTryOn')} />
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="font-semibold">{copy('بارگذاری و نمای تصویر', 'Loading and image viewer')}</h2></CardHeader>
        <CardContent className="grid gap-4">
          <Button type="button" variant="outline" className="justify-self-start" aria-pressed={measured}
            onClick={() => setMeasured((value) => !value)}>{copy('پیشرفت اندازه‌گیری‌شده', 'Measured progress')}</Button>
          {measured ? <Progress value={45} aria-label={copy('پیشرفت بارگذاری', 'Upload progress')} /> : (
            <LoadingStatus className="flex items-center gap-2"><Spinner size={18} />{copy('در حال بارگذاری', 'Loading')}</LoadingStatus>
          )}
          <Button ref={comparisonOpener} type="button" className="justify-self-start"
            onClick={() => { setShowOriginal(false); setComparisonOpen(true); }}>{copy('باز کردن مقایسه', 'Open comparison')}</Button>
          <ImageComparisonDialog open={comparisonOpen} onClose={() => setComparisonOpen(false)} opener={comparisonOpener}
            dir={fa ? 'rtl' : 'ltr'} title={copy('مقایسهٔ اتاق', 'Room comparison')} closeLabel={t('common.close')}
            renderResult={(className) => <img src="/images/prop/after.webp" alt={t('tryOn.result.after')} className={className} />}
            comparison={{
              afterLabel: t('tryOn.result.after'), beforeLabel: t('tryOn.result.before'),
              originalSelected: showOriginal, onSelectOriginal: setShowOriginal,
              renderOriginal: (className) => <img src="/images/prop/before.webp" alt={t('tryOn.result.before')} className={className} />,
            }}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="font-semibold">{copy('ردیف سبد خرید', 'Basket line')}</h2></CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" aria-pressed={roomy} onClick={() => setRoomy((value) => !value)}>{copy('نمای بازتر', 'Roomy layout')}</Button>
            <Button ref={resetBasket} type="button" variant="outline" onClick={() => setItem(sample)}>{copy('بازنشانی', 'Reset')}</Button>
            <Button type="button" variant="outline" onClick={() => setItem({ ...sample, status: 'unavailable' })}>{copy('نمایش ناموجود', 'Show unavailable')}</Button>
          </div>
          {item ? <BasketLine item={{ ...item, product_name: copy('صندلی بلوط HOMA 01', 'HOMA 01 oak chair'),
            variant_label: copy('بلوط روشن', 'Light oak') }} roomy={roomy} updateQuantity={updateQuantity}
            removeItem={() => { resetBasket.current?.focus(); setItem(null); }} acceptPrice={acceptPrice} /> : <p role="status">{t('basket.empty')}</p>}
        </CardContent>
      </Card>
    </main>
  );
}

const root = document.getElementById('root');
if (import.meta.env.DEV && root) {
  if (!['fa', 'en'].includes(i18n.language)) void i18n.changeLanguage('fa');
  createRoot(root).render(<DesignPreview />);
}
