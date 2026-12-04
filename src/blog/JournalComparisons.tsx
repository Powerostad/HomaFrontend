import { useTranslation } from 'react-i18next';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import './journal-comparisons.css';

const stories = [
  {
    id: 'accessories',
    title: 'landing.accessories.title',
    body: 'landing.accessories.body',
    photos: [
      { name: 'accessories-before', alt: 'landing.accessories.beforeAlt' },
      { name: 'accessories-after', alt: 'landing.accessories.afterAlt' },
    ],
  },
  {
    id: 'style',
    title: 'landing.accessories.style.title',
    body: 'landing.accessories.style.body',
    photos: [
      { name: 'style-classic', alt: 'landing.accessories.style.classicAlt' },
      { name: 'style-modern', alt: 'landing.accessories.style.modernAlt' },
    ],
  },
] as const;

export function JournalComparisons() {
  const { t } = useTranslation();
  return (
    <section id="home-accessories" className="hs-accessories" aria-label={t('landing.home.compareLabel')}>
      <div className="hs-accessories-inner">
        {stories.map(story => (
          <article key={story.id} id={`home-${story.id}-story`}
            className="hs-accessories-story" data-story={story.id}
            aria-labelledby={`hs-${story.id}-title`}>
            <header className="hs-accessories-copy">
              <h2 id={`hs-${story.id}-title`}>{t(story.title)}</h2>
              <p>{t(story.body)}</p>
            </header>
            <figure className="hs-accessories-photo">
              <BeforeAfterSlider
                className="journal-comparison-slider"
                beforeImage={`/images/home-story/${story.photos[0].name}.webp`}
                afterImage={`/images/home-story/${story.photos[1].name}.webp`}
                beforeAlt={t(story.photos[0].alt)}
                afterAlt={t(story.photos[1].alt)}
                label={`${t('landing.home.compareLabel')} — ${t(story.title)}`}
                initialPosition={50}
                mobileVariant={false}
                lazy
              />
              <figcaption dir="ltr">
                <span>{t('tryOn.result.after')}</span>
                <span>{t('tryOn.result.before')}</span>
              </figcaption>
            </figure>
          </article>
        ))}
      </div>
    </section>
  );
}
