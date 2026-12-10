import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSiteTranslation } from '@/i18n/siteCopy';
import './home-faq.css';

export function HomeFaq({ onStudioStart }: { onStudioStart?: () => void }) {
  const { t, i18n } = useTranslation();
  const { siteText } = useSiteTranslation();
  const Arrow = i18n.dir() === 'rtl' ? ArrowLeft : ArrowRight;
  const item = (key: string) => ({
    title: t(`landing.experience.faq.${key}.question`),
    description: t(`landing.experience.faq.${key}.answer`),
  });
  const questions = ['overview', 'audience', 'app', 'availability', 'accuracy', 'buy', 'human', 'membership'].map(item);

  return (
    <>
      <section id="home-faq" className="home-faq" aria-labelledby="homa-home-faq-title">
        <div className="home-faq-layout">
          <h2 id="homa-home-faq-title">{t('landing.experience.faq.title')}</h2>
          <div className="home-faq-questions">
            {questions.map(question => (
              <details key={question.title}>
                <summary>
                  {question.title}
                  <span className="home-faq-indicator"><Plus size={17} strokeWidth={1.6} aria-hidden="true" /></span>
                </summary>
                <p>{question.description}</p>
              </details>
            ))}
          </div>
          <a href="/support" className="home-faq-support">
            {t('landing.experience.faq.support')} <Arrow size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
      <section className="home-faq-closing" aria-labelledby="home-faq-closing-title">
        <h2 id="home-faq-closing-title">{t('landing.experience.closing.title')}</h2>
        <Link to="/studio" onClick={onStudioStart} className="homa-home-button">
          {siteText('شروع طراحی خونه‌ام')} <ArrowLeft size={18} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
