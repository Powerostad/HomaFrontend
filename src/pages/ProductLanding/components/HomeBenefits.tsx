import { useTranslation } from 'react-i18next';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './home-benefits.css';

const benefits = [
  { key: 'design', image: '/images/home-story/assistant-purchase.webp', destination: '/studio' },
  { key: 'budget', image: '/images/design-to-shop/woven-pendant.webp', destination: '#how-it-works' },
  { key: 'designer', image: '/images/home-story/assistant-design.webp', destination: '#pricing' },
] as const;

export function HomeBenefits({ onStudioStart }: { onStudioStart?: () => void }) {
  const { t, i18n } = useTranslation();
  const Arrow = i18n.dir() === 'rtl' ? ArrowUpLeft : ArrowUpRight;

  return (
    <section id="home-benefits" className="home-benefits" aria-labelledby="home-benefits-title">
      <div className="home-benefits-stage">
        <img className="home-benefits-backdrop" src="/images/design-to-shop/project-v2.webp" alt="" loading="lazy" decoding="async" />
        <h2 id="home-benefits-title">{t('landing.homeBenefits.title')}</h2>
        <div className="home-benefits-grid">
          {benefits.map(({ key, image, destination }) => {
            const copy = 'landing.homeBenefits.' + key;
            const content = (
              <>
                <div className="home-benefit-media">
                  <img src={image} alt="" loading="lazy" decoding="async" />
                </div>
                <div className="home-benefit-copy">
                  <h3>{t(copy + '.title')}</h3>
                  <p>{t(copy + '.description')}</p>
                </div>
                <span className="home-benefit-action">
                  {t(copy + '.action')} <Arrow size={14} strokeWidth={1.6} aria-hidden="true" />
                </span>
              </>
            );

            return (
              <article key={key} className="home-benefit" data-benefit={key}>
                {key === 'design'
                  ? <Link to={destination} onClick={onStudioStart}>{content}</Link>
                  : <a href={destination}>{content}</a>}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
