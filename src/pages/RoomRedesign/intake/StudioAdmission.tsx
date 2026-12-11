import { Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { BEDROOM_EDIT_PATH } from '@/analytics/campaignMeasurement';
import { campaignRooms, waitlistLink } from '@/services/campaignAdmission';
import './studio-admission.css';

export function StudioAdmission({ signIn, unavailable }: { signIn?: () => void; unavailable?: boolean }) {
  const { siteText: copy, siteDirection } = useSiteTranslation();
  return <div dir={siteDirection()}>
    <Header />
    <main className="studio-admission">
      <h1>{copy(unavailable ? 'دسترسی استودیو بررسی نشد' : 'کدام فضا را می‌خواهی طراحی کنی؟')}</h1>
      {unavailable ? <p>{copy('شرایط بسته یا وضعیت پروژه را در حساب هما بررسی کن.')}</p> : <>
        <p>{copy('برای شروع، بستهٔ طراحی اتاق خواب در دسترس است. برای فضاهای دیگر می‌توانی درخواست دسترسی ثبت کنی.')}</p>
        <ul aria-label={copy('نوع فضا')}>
          {campaignRooms.map(([room, label]) => <li key={room}>
            <Link to={room === 'bedroom' ? BEDROOM_EDIT_PATH : waitlistLink(room)}>{copy(label)}</Link>
          </li>)}
        </ul>
      </>}
      <div className="studio-admission-actions">
        {signIn && <Button onClick={signIn}>{copy('ورود به حساب هما')}</Button>}
        <Link to="/studio/projects">{copy('ادامهٔ پروژه')}</Link>
        {unavailable && <Link to={BEDROOM_EDIT_PATH}>{copy('دیدن جزئیات بسته')}</Link>}
      </div>
    </main>
  </div>;
}
