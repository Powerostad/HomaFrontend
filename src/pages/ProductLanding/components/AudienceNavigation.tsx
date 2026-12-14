import { useSiteTranslation } from '@/i18n/siteCopy';
import './studio-landing.css';

/** Separate destinations, not an audience toggle inside the design form.
 * The canvas for this component is at tempo/designs/design-system/public-editorial/index.canvas.tsx.
 * If you adjust it, keep that canvas and its asset declaration in sync.
 */
export function AudienceNavigation({ host = false }: { host?: boolean }) {
  const { siteText: copy } = useSiteTranslation();
  return <nav className="landing-audience-nav" aria-label={copy('مسیرهای هُما')}>
    <a href="/" aria-current={!host ? 'page' : undefined}>{copy('هُما برای خانه')}</a>
    <a href="/hosts" aria-current={host ? 'page' : undefined}>{copy('هُما برای میزبان‌ها')}</a>
  </nav>;
}
