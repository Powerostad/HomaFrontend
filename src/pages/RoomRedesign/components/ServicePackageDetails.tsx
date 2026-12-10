import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useSiteTranslation } from '@/i18n/siteCopy';
import type { ServicePackage } from '../services/redesignChatService';

export function canSearchService(service: ServicePackage) {
  return service.state === 'paid' && (service.search_recoveries > 0 ||
    service.changes_open && service.searches_remaining > 0);
}

export function canReviseService(service: ServicePackage) {
  return service.state === 'paid' && (service.revision_recoveries > 0 ||
    service.changes_open && service.revisions_remaining > 0);
}

export function ServicePackageDetails({ service, onInitialRecovery }: {
  service: ServicePackage;
  onInitialRecovery?: () => void;
}) {
  const { t } = useTranslation();
  const { siteText: copy, siteLocale } = useSiteTranslation();
  const number = new Intl.NumberFormat(siteLocale());
  const date = new Intl.DateTimeFormat(siteLocale(), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran' });
  const ends = (value?: string) => value ? date.format(new Date(value)) : copy('از تحویل طراحی اولیه');
  const warranty = (active: boolean, value?: string) =>
    value ? copy(active ? 'فعال تا {{date}}' : 'پایان‌یافته در {{date}}', { date: ends(value) }) : ends();
  const closed = !canReviseService(service) || !canSearchService(service);
  return (
    <details className="my-3 border-y border-border-subtle py-2 text-sm leading-7">
      <summary className="cursor-pointer font-semibold">
        {copy('حقوق بسته طراحی')}
        {' · '}
        {copy('{{count}} اصلاح', { count: number.format(service.revisions_remaining) })}
        {' · '}
        {copy('{{count}} جست‌وجو', { count: number.format(service.searches_remaining) })}
      </summary>
      <dl className="grid gap-1 py-2">
        <div><dt className="inline font-medium">{copy('فرصت اصلاح تا')}</dt>{' '}<dd className="inline">{ends(service.revision_until)}</dd></div>
        <div><dt className="inline font-medium">{copy('ضمانت رضایت اولیه')}</dt>{' '}<dd className="inline">{warranty(service.satisfaction_active, service.satisfaction_until)}</dd></div>
        <div><dt className="inline font-medium">{copy('ضمانت عملکرد سیستم')}</dt>{' '}<dd className="inline">{warranty(service.system_warranty_active, service.system_warranty_until)}</dd></div>
        <div><dt className="inline font-medium">{copy('دسترسی به طرح‌ها تا')}</dt>{' '}<dd className="inline">{ends(service.access_until)}</dd></div>
      </dl>
      {service.initial_recovery && onInitialRecovery && <p>
        <Button type="button" variant="outline" onClick={onInitialRecovery}>{t('studioDecision.startInitialRecovery')}</Button>
      </p>}
      {service.revision_recoveries + service.search_recoveries > 0 &&
        <p>{copy('بازیابی جبرانی ثبت شده است و از سهمیه عادی کسر نمی‌شود.')}</p>}
      <p className="text-content-secondary">{copy('قرارداد خرید: یک طراحی اولیه، {{revisions}} اصلاح، {{searches}} جست‌وجو و {{months}} ماه دسترسی.', { revisions: number.format(service.terms.revisions), searches: number.format(service.terms.searches), months: number.format(service.terms.access_months) })}</p>
      <p className="text-content-secondary">{copy('فقط رندر اصلاحی موفق یا جست‌وجویی که گزینه معتبر تازه پیدا کند از سهمیه کم می‌شود.')}</p>
      {closed && <p>{copy('بعضی عملیات بسته در دسترس نیستند.')}{' '}<Link to="/support" className="underline">{copy('تماس با پشتیبانی')}</Link></p>}
    </details>
  );
}
