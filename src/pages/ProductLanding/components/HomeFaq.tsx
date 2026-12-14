import { ArrowLeft, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * The canvas for this component is at tempo/designs/design-system/public-editorial/index.canvas.tsx.
 * If you adjust it, keep that canvas and its asset declaration in sync.
 */
export function HomeFaq({ onStudioStart }: { onStudioStart?: () => void }) {
  const { t } = useTranslation();
  return <section id="home-faq" className="homa-editorial-faq" aria-labelledby="homa-home-faq-title">
    <div className="homa-home-shell">
      <header><h2 id="homa-home-faq-title">{t('landing.experience.faq.title')}</h2></header>
      <div className="homa-home-questions">{['start', 'buy', 'cost', 'accuracy'].map(key => <details key={key}><summary>{t('landing.experience.faq.' + key + '.question')}<Plus size={20} strokeWidth={1.1} aria-hidden="true" /></summary><p>{t('landing.experience.faq.' + key + '.answer')}</p></details>)}</div>
      <a href="/support" className="homa-home-text-link">{t('landing.experience.faq.support')}<ArrowLeft size={20} /></a>
      <div className="homa-editorial-closing"><h2>{t('landing.experience.closing.title')}</h2><Link to="/studio" onClick={onStudioStart} className="homa-home-button">{t('landing.experience.start')}<ArrowLeft size={21} /></Link></div>
    </div>
  </section>;
}
