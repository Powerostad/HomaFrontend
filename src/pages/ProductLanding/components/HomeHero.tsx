import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { HomeHeroVideo } from './HomeHeroVideo';
import { HomeOpening } from './HomeOpening';
import './home-hero.css';

export function HomeHero({ onStudioStart }: { onStudioStart?: () => void }) {
  const { t, i18n } = useTranslation();
  const { siteText } = useSiteTranslation();
  const Arrow = i18n.dir() === 'rtl' ? ArrowLeft : ArrowRight;
  const poster = useRef<HTMLImageElement>(null);

  return <>
    <section className="hh-hero" aria-labelledby="hh-title">
      <picture className="hh-media" aria-hidden="true">
        <source media="(max-width: 700px)" srcSet="/images/home-editorial/hero-mobile-poster.webp" />
        <img ref={poster} src="/images/home-editorial/hero-desktop-poster.webp" alt="" {...{ fetchpriority: 'high' }} />
      </picture>
      <HomeHeroVideo />
      <div className="hh-content">
        <h1 id="hh-title">{t('landing.scroll.headline')}</h1>
        <p>{t('landing.scroll.intro')}</p>
        <Link className="hh-cta" to="/studio" onClick={onStudioStart}>
          {siteText('شروع طراحی روی عکس خونه‌ام')}
          <Arrow size={20} aria-hidden="true" />
        </Link>
      </div>
    </section>
    <HomeOpening poster={poster} />
  </>;
}
