import { useSiteTranslation } from '@/i18n/siteCopy';

const comparisons = [
  ['الهام گرفتن از عکس‌های فضاهای دیگه', 'دیدن طرح روی عکس اتاق خودت'],
  ['جست‌وجوی جداگانه برای وسایل هر عکس', 'دیدن محصولات پیشنهادی و لینک فروشنده‌های ایرانی'],
  ['حدس زدن اینکه وسایل جدید با وسایل فعلی جور درمی‌آن یا نه', 'مقایسهٔ چیدمان تازه با حفظ وسایلی که می‌خوای نگه داری'],
  ['تصمیم‌گیری دربارهٔ خرید از روی عکس‌های پراکنده', 'مرور طرح، برنامهٔ تغییر و پیشنهادهای خرید در یک‌جا'],
] as const;

export function HomeWhyHoma() {
  const { siteText } = useSiteTranslation();

  return (
    <section id="why-homa" className="hs-why" aria-labelledby="hs-why-title">
      <header>
        <h2 id="hs-why-title">{siteText('از ایده تا پیدا کردن وسایلش در بازار ایران')}</h2>
        <p>{siteText('هما از عکس خونهٔ خودت شروع می‌کنه و برای تکمیل طرح، وسایل متناسب از بازار ایران پیشنهاد می‌ده.')}</p>
      </header>
      <table>
        <thead><tr>
          <th scope="col">{siteText('روش همیشگی')}</th>
          <th scope="col">{siteText('طراحی و خرید با هما')}</th>
        </tr></thead>
        <tbody>
          {comparisons.map(([usual, homa]) => <tr key={usual}><td>{siteText(usual)}</td><td>{siteText(homa)}</td></tr>)}
        </tbody>
      </table>
    </section>
  );
}
