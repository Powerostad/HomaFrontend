import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSiteTranslation } from '@/i18n/siteCopy';

export function StudioProgress({ progress, back, disabled, label = 'مراحل آماده‌سازی طراحی' }: {
  progress: number; back: () => void; disabled?: boolean; label?: string;
}) {
  const { siteText: copy, siteDirection } = useSiteTranslation();
  const Arrow = siteDirection() === 'rtl' ? ChevronRight : ChevronLeft;
  return <header className="sf-top">
    <button type="button" onClick={back} disabled={disabled} aria-label={copy('قبلی')}><Arrow size={18} /></button>
    <div className="sf-track" role="progressbar" aria-label={copy(label)} aria-valuenow={progress}>
      <span style={{ width: progress + '%' }} />
    </div>
  </header>;
}
