import { ArrowLeft, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { consultationQuestion, creditQuestion } from './HomePricing';

export function HomeFaq({ onStudioStart }: { onStudioStart?: () => void }) {
  const { t } = useTranslation();
  const { siteText } = useSiteTranslation();
  const item = (key: string) => ({
    title: t(`landing.experience.faq.${key}.question`),
    description: t(`landing.experience.faq.${key}.answer`),
  });
  const questions = [
    item('start'),
    { title: siteText(creditQuestion.title), description: siteText(creditQuestion.description) },
    item('buy'),
    item('cost'),
    item('accuracy'),
    { title: siteText(consultationQuestion.title), description: siteText(consultationQuestion.description) },
  ];
  return <section id="home-faq" className="homa-editorial-faq" aria-labelledby="homa-home-faq-title">
    <div className="homa-home-shell">
      <header><h2 id="homa-home-faq-title">{t('landing.experience.faq.title')}</h2></header>
      <div className="homa-home-questions">{questions.map(question => (
        <details key={question.title}>
          <summary>{question.title}<Plus size={20} strokeWidth={1.1} aria-hidden="true" /></summary>
          <p>{question.description}</p>
        </details>
      ))}</div>
      <a href="/support" className="homa-home-text-link">{t('landing.experience.faq.support')}<ArrowLeft size={20} /></a>
      <div className="homa-editorial-closing"><h2>{t('landing.experience.closing.title')}</h2><Link to="/studio" onClick={onStudioStart} className="homa-home-button">{siteText('شروع طراحی خونه‌ام')}<ArrowLeft size={21} aria-hidden /></Link></div>
    </div>
  </section>;
}
