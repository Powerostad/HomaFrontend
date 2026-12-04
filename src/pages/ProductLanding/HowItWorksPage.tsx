import { useTranslation } from 'react-i18next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useSeo } from '@/hooks/useSeo';
import { HomeBeforeBuying } from './components/HomeBeforeBuying';

export function HowItWorksContent() {
  const { t } = useTranslation();
  return (
    <div className="hs-page">
      <h1 className="bg-editorial-cream px-6 py-6 text-center text-2xl font-medium md:py-9 md:text-3xl">
        {t('landing.experience.nav.how')}
      </h1>
      <HomeBeforeBuying />
    </div>
  );
}

export function HowItWorksPage() {
  const { t } = useTranslation();
  useSeo({ title: t('landing.experience.nav.how'), canonical: 'https://myhoma.ir/how-it-works' });
  return <><Header /><main><HowItWorksContent /></main><Footer /></>;
}
