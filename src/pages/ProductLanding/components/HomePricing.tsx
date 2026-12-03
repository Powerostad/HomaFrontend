import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { studioStarter } from '@/config/studioStarter';
import { useSiteTranslation } from '@/i18n/siteCopy';
import './pricing-preview.css';

const plans = [
  {
    name: 'Starter',
    price: studioStarter.priceToman,
    credits: studioStarter.credits,
    label: 'طراحی با هوش مصنوعی هما',
    purpose: 'برای وقتی که می‌خوای خودت با کمک هما تغییرات خونه‌ات رو مدیریت کنی.',
    features: ['طرح روی عکس اتاق و برنامهٔ تغییرات', 'محصولات پیشنهادی از بازار ایران', 'پشتیبانی فنی استودیو'],
    distinction: 'بدون مشاورهٔ انسانی اختصاصی',
  },
  {
    name: 'Pro',
    price: 1_350_000,
    credits: 30,
    label: 'پیشنهاد هما',
    purpose: 'برای وقتی که علاوه بر طراحی با هما، نظر یک طراح داخلی رو هم می‌خوای.',
    features: ['تمام خدمات استودیو Starter', 'یک نوبت مشاوره با طراح داخلی هما', 'بررسی طرح و انتخاب وسایل', 'اولویت‌بندی تغییرات متناسب با بودجه'],
    distinction: 'تصمیم‌گیری با نظر تخصصی طراح',
  },
  {
    name: 'Max',
    price: 2_800_000,
    credits: 80,
    label: 'طراحی با همراهی گسترده‌تر',
    purpose: 'برای طراحی چند فضا و استفاده از نظر طراح در مراحل بیشتری از تغییرات و خرید.',
    features: ['تمام خدمات Pro', 'ظرفیت بیشتر برای طراحی و اصلاح', 'مشاوره در مراحل طراحی، تغییرات و خرید'],
  },
] as const;

const deliverables = [
  'تصویر بهبودیافتهٔ فضای خودت، با حفظ وسایل مناسب موجود',
  'برنامهٔ تغییرات',
  'محصولات پیشنهادی',
];

export const creditQuestion = {
  title: 'اعتبار طراحی چطور مصرف می‌شه؟',
  description: 'شروع طراحی هر فضای تازه، مثل نشیمن یا اتاق خواب، یک اعتبار مصرف می‌کنه. اصلاح طرح توی همون پروژه اعتبار جداگانه کم نمی‌کنه.',
};

export const consultationQuestion = {
  title: 'مشاورهٔ طراح در Pro و Max چطور انجام می‌شه؟',
  description: 'Pro شامل یک نوبت بررسی طرح، انتخاب وسایل و اولویت‌بندی تغییراته. Max برای همراهی در مراحل بیشتری از طراحی تا خرید در نظر گرفته شده. برای اطلاع از شیوه و زمان مشاوره و تعداد نوبت‌های Max، پیش از خرید با تیم هما تماس بگیر.',
};

const serviceDetails = [
  creditQuestion,
  consultationQuestion,
  {
    title: 'پشتیبانی سرویس چه کمکی می‌کنه؟',
    description: 'همهٔ بسته‌ها برای ورود به حساب، استفاده از استودیو، اعتبار، پردازش و خطاهای فنی پشتیبانی دارن.',
  },
  {
    title: 'چه هزینه‌هایی جداست؟',
    description: 'هزینهٔ خرید وسایل و اجرای تغییرات جداست. لینک فروشنده در صورت وجود نمایش داده می‌شه و موجودی محصولات به فروشنده بستگی داره.',
  },
];

export function HomePricing({ standalone = false }: { standalone?: boolean }) {
  const { siteText: t, siteDirection, siteLocale } = useSiteTranslation();
  const number = new Intl.NumberFormat(siteLocale());
  const direction = siteDirection();
  const Title = standalone ? 'h1' : 'h2';
  const Subtitle = standalone ? 'h2' : 'h3';
  const PlanTitle = standalone ? 'h3' : 'h4';

  return (
    <div id="pricing" dir={direction} className="homa-pricing" tabIndex={-1}>
      <section className="homa-pricing__main" aria-labelledby="pricing-title">
        <header className="homa-pricing__intro">
          <Title id="pricing-title" className="homa-pricing__title">{t('تعرفه‌های استودیو هما')}</Title>
          <p>{t('قبل از خرید وسایل، طرح رو توی خونهٔ خودت ببین و با اطمینان بیشتری تصمیم بگیر.')}</p>
        </header>

        <section className="homa-pricing__deliverables" aria-labelledby="pricing-deliverables">
          <Subtitle id="pricing-deliverables" className="homa-pricing__deliverables-title">{t('در هر پروژه چه دریافت می‌کنی؟')}</Subtitle>
          <ul>
            {deliverables.map(item => <li key={item}>{t(item)}</li>)}
          </ul>
        </section>

        <div className="homa-pricing__grid">
          {plans.map(plan => {
            const price = number.format(plan.price);
            const credits = number.format(plan.credits);
            return (
              <article key={plan.name} className="homa-pricing__card" data-plan={plan.name}>
                <div className="homa-pricing__card-top">
                  <Subtitle className="homa-pricing__plan-name"><bdi lang="en">{plan.name}</bdi></Subtitle>
                  <span>{t('تا {{credits}} پروژه', { credits })}</span>
                </div>
                <p className="homa-pricing__label">{t(plan.label)}</p>
                <p className="homa-pricing__price">
                  <strong>{price}</strong>
                  <span>{t('تومان')}</span>
                </p>
                <div className="homa-pricing__card-service">
                  <PlanTitle className="homa-pricing__plan-purpose">{t(plan.purpose)}</PlanTitle>
                  <ul>
                    {plan.features.map(feature => (
                      <li key={feature}>
                        <Check size={15} strokeWidth={2.2} aria-hidden />
                        <span>{t(feature)}</span>
                      </li>
                    ))}
                    <li><Check size={15} strokeWidth={2.2} aria-hidden />
                      <span>{t('اصلاح طرح در همان پروژه بدون کسر اعتبار اضافه')}</span>
                    </li>
                  </ul>
                </div>
                <div className="homa-pricing__card-footer">
                  {'distinction' in plan && <p className="homa-pricing__distinction">{t(plan.distinction)}</p>}
                  <p className="homa-pricing__distinction">{t('برای پرداخت وارد حساب هما شو.')}</p>
                  <Button asChild className="homa-pricing__choose">
                    <a href={'/studio?view=credits&plan=' + plan.name.toLowerCase()}>
                      {t('خرید بستهٔ {{plan}}', { plan: plan.name })}
                    </a>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>

        <p className="homa-pricing__terms">
          {t('پرداخت یک‌باره، بدون تمدید خودکار')}
          <a href={standalone ? '#pricing-details' : '#home-faq'}>{t('شرایط بسته‌ها')}</a>
        </p>
      </section>

      {standalone && <section id="pricing-details" className="homa-pricing__details" aria-labelledby="pricing-details-title">
        <div className="homa-pricing__details-inner">
          <Subtitle id="pricing-details-title" className="homa-pricing__details-title">{t('شرایط بسته‌ها')}</Subtitle>
          <div className="homa-pricing__questions">
            {serviceDetails.map(item => (
              <details key={item.title}>
                <summary>{t(item.title)}</summary>
                <p>{t(item.description)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>}
    </div>
  );
}
