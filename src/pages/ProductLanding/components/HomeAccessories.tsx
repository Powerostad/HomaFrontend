import { useTranslation } from 'react-i18next';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import './home-accessories.css';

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

/**
 * The canvas for this component is at tempo/designs/design-system/public-editorial/index.canvas.tsx.
 * If you adjust it, keep that canvas and its asset declaration in sync.
 */
export function HomeAccessories() {
  const { t } = useTranslation();
  return (
    <section id="home-accessories" className="hs-accessories" aria-labelledby="hs-accessories-title">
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
