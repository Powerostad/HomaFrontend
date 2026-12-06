import { useState, type ReactNode } from 'react';
import { Brush, Check, Scan, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { AuthenticatedImage } from '@/components/figma/AuthenticatedImage';
import './studio-processing.css';

const stages = [
  ['بررسی عکس اتاقت', 'نور، چیدمان و وسایلی که توی عکس هستن رو بررسی می‌کنیم.', Scan],
  ['طراحی تغییرات', 'خواسته‌هات رو با فضای اتاقت کنار هم می‌ذاریم.', Brush],
  ['پیدا کردن وسایل مناسب', 'دنبال گزینه‌های متناسب با طرحت در فروشگاه‌های ایرانی می‌گردیم.', Search],
  ['ساخت تصویر تازه', 'تغییرات پیشنهادی رو روی عکس اتاقت پیاده می‌کنیم.', Sparkles],
  ['آماده‌سازی نتیجه', 'طرح و پیشنهادهای آماده رو کنار هم می‌ذاریم.', Check],
] as const;

export function StudioProcessing({ stage, image, caption, status, header, children, footer }: {
  stage: number; image?: string | null; caption?: string; status?: string | null;
  header?: ReactNode; children?: ReactNode; footer?: ReactNode;
}) {
  const { siteText: copy, siteDirection } = useSiteTranslation();
  const [failed, setFailed] = useState<string>();
  const [title, description, Icon] = stages[stage] ?? ['در حال ثبت درخواست…', 'عکس و انتخاب‌هات رو برای طراحی می‌فرستیم.', Scan] as const;
  const visible = image && image !== failed;
  return <section className="sp-screen" dir={siteDirection()} data-stage={stage}>
    <header>{header || 'HOMA'}</header>
    <div className="sp-art" key={stage}>
      {stage === 2 && <div className="sp-stores" aria-hidden="true">
        {['digikala.svg', 'basalam-icon.png', 'rost-logo.svg', 'torob-logo.svg'].map(logo =>
          <img key={logo} src={'/images/design-to-shop/' + logo} alt="" />)}
      </div>}
      <div className="sp-print">
        {visible ? <AuthenticatedImage src={image} alt={caption || copy('عکس فضای شما')} onError={() => setFailed(image)} />
          : <img src="/images/home-story/accessories-after.webp" alt={copy('الهام تصویری نمونه')} />}
        {stage === 0 && <span className="sp-scan" />}
        <span className="sp-symbol"><Icon size={24} strokeWidth={1.5} /></span>
      </div>
      <div className="sp-chip">{visible ? caption || copy('عکس فضای شما') : copy('الهام تصویری نمونه')}</div>
    </div>
    <div role="status" className="sp-copy">
      <h1>{copy(title)}</h1>
      <p>{status || copy(description)}</p>
    </div>
    <div className="sp-dots" aria-hidden="true">{stages.map(([name], i) => <i key={name} data-active={stage === i} />)}</div>
    {children}
    {footer && <footer>{footer}</footer>}
  </section>;
}

export function ProcessingPreview() {
  const { siteText: copy } = useSiteTranslation();
  const [stage, setStage] = useState(0);
  return <StudioProcessing stage={stage} header={copy('پیش‌نمایش مراحل طراحی')}
    image={'/images/home-story/accessories-' + (stage === 4 ? 'after' : 'before') + '.webp'}
    caption={copy('پروژهٔ نمونه')}
    footer={<><button type="button" onClick={() => setStage((stage + 1) % stages.length)}>
      {copy(stage === 4 ? 'از اول' : 'مرحلهٔ بعد')}</button><Link to="/studio">{copy('بازگشت به استودیو')}</Link></>} />;
}

