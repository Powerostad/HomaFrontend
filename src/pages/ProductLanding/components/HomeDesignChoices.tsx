import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ChevronsLeftRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './home-design-choices.css';

const media = (name: string) => `/images/home-story/${name}.webp`;
const examples = [
  { key: 'wardrobe', photo: 'wardrobe-v20261121', ratio: 884 / 887, split: 28, source: 'https://arayantarsim.com/services/wall-closet' },
  { key: 'bathroom', photo: 'bathroom-wide', ratio: 1, split: 18, source: 'https://caspiancabinet.com/product-category/ست-آینه-و-باکس-روشویی/wood/' },
  { key: 'curtain', photo: 'curtain', ratio: 1, split: 50, source: 'https://evimdecor.com/product/solid-milky-silk-curtain' },
  { key: 'wallpaper', photo: 'wallpaper-room', ratio: 736 / 946, split: 20, source: 'https://extreme-walls.com/product/atom-wallpaper-6059/' },
] as const;

type Example = (typeof examples)[number];
function RoomComparison({ example }: { example: Example }) {
  const { t } = useTranslation();
  const [split, setSplit] = useState<number>(example.split);
  const photo = (side: string) => media(example.photo + '-' + side);
  const describe = (side: string) => t(`landing.choices.${example.key}.${side}`);
  const compareLabel = t('landing.home.compareLabel') + ' — ' + t(`landing.choices.${example.key}.name`);
  function moveDivider(event: PointerEvent<HTMLInputElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width) setSplit(Math.round(100 * Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))));
  }
  return (
    <div className="hdc-viewer" style={{ '--hdc-ratio': example.ratio } as CSSProperties}>
      <div className="hdc-photo" dir="ltr" style={{ '--hdc-split': `${split}%` } as CSSProperties}>
        <img src={photo('after')} alt={describe('after')} draggable={false} />
        <img className="hdc-original" src={photo('before')} alt={describe('before')} draggable={false}
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
        {split > 14 && <small className="hdc-before">{t('tryOn.result.before')}</small>}
        {split < 85 && <small className="hdc-after">{t('landing.choices.after')}</small>}
        <span className="hdc-divider" style={{ left: split + '%' }} aria-hidden="true"><ChevronsLeftRight size={18} /></span>
        <input className="hdc-range" dir="ltr" type="range" min="0" max="100" value={split}
          aria-label={compareLabel} onChange={e => setSplit(e.currentTarget.valueAsNumber)}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            moveDivider(event);
          }}
          onPointerMove={event => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) moveDivider(event);
          }} />
      </div>
    </div>
  );
}

export function HomeDesignChoices({ onStudioStart }: { onStudioStart?: () => void }) {
  const { t, i18n } = useTranslation();
  const [active, setActive] = useState(0);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia?.('(width > 700px)').matches) {
      setActive(examples.findIndex(example => example.key === 'wallpaper'));
    }
    const node = section.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute('data-in-view', entry.intersectionRatio >= .5);
    }, { threshold: .5 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const dragStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const selected = examples[active];
  const text = (key: string) => t('landing.choices.' + key);
  const detail = (key: string) => text(selected.key + '.' + key);
  const isRtl = i18n.dir() === 'rtl';
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const Previous = isRtl ? ChevronRight : ChevronLeft;
  const Next = isRtl ? ChevronLeft : ChevronRight;

  function moveExample(step: number) {
    setActive(current => (current + step + examples.length) % examples.length);
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('a, button, input')) return;
    dragStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function previewDrag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (start?.id !== event.pointerId) return;
    const distance = event.clientX - start.x;
    if (Math.abs(distance) < 6 || Math.abs(distance) < Math.abs(event.clientY - start.y)) return;
    event.currentTarget.dataset.dragging = 'true';
    event.currentTarget.style.setProperty('--hdc-drag-x', `${Math.max(-64, Math.min(64, distance * .5))}px`);
  }

  function resetDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragStart.current?.id !== event.pointerId) return;
    dragStart.current = null;
    delete event.currentTarget.dataset.dragging;
    event.currentTarget.style.removeProperty('--hdc-drag-x');
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (start?.id !== event.pointerId) return;
    const distance = event.clientX - start.x;
    resetDrag(event);
    if (Math.abs(distance) < 38 || Math.abs(distance) < Math.abs(event.clientY - start.y)) return;
    moveExample(Math.sign(distance) * (isRtl ? 1 : -1));
  }

  const startLink = <Link className="hdc-start" to="/studio" onClick={onStudioStart}>
    <span>{text('start')}</span><Arrow size={16} aria-hidden="true" />
  </Link>;
  return <section ref={section} className="hdc" id="home-shopping" aria-labelledby="hdc-title">
    <div className="hdc-stage" data-example={selected.key}>
      <div className="hdc-showcase">
        <header className="hdc-head" id="hdc-content" aria-live="polite">
          <h2 id="hdc-title">{detail('question')}</h2>
          <p>{detail('answer')}</p>
        </header>
        <div className="hdc-gallery" id="hdc-gallery" onPointerDown={beginDrag} onPointerMove={previewDrag}
          onPointerUp={finishDrag} onPointerCancel={resetDrag} onLostPointerCapture={resetDrag}>
          <div className="hdc-reel" aria-hidden="true">
            {examples.map((example, index) => {
              const distance = (index - active + examples.length + 2) % examples.length - 2;
              return <img key={example.key} src={media(example.photo + '-after')} alt="" loading="lazy"
                data-distance={Math.abs(distance)} style={{ '--hdc-offset': distance * (isRtl ? -1 : 1) } as CSSProperties} />;
            })}
            <img className="hdc-reel-edge" src={media(examples[(active + 2) % examples.length].photo + '-before')}
              alt="" loading="lazy" data-distance="2" style={{ '--hdc-offset': isRtl ? -2 : 2 } as CSSProperties} />
          </div>
          <div className="hdc-device">
            <div className="hdc-screen">
              <div className="hdc-screen-head"><span>HOMA</span><strong>{detail('name')}</strong></div>
              <RoomComparison key={selected.key} example={selected} />
              <a className="hdc-source" href={selected.source} target="_blank" rel="noopener noreferrer"
                style={{ '--hdc-detail': `url(${media(selected.photo + '-after')})` } as CSSProperties}>
                <span><strong>{detail('item')}</strong><small>{detail('seller')}</small></span>
                <ExternalLink size={16} aria-hidden="true" />
              </a>
              {startLink}
            </div>
          </div>
          <button type="button" className="hdc-arrow hdc-prev" aria-label={t('landing.heroGallery.previous')}
            aria-controls="hdc-gallery hdc-content" onClick={() => moveExample(-1)}>
            <Previous size={19} aria-hidden="true" />
          </button>
          <button type="button" className="hdc-arrow hdc-next" aria-label={t('landing.heroGallery.next')}
            aria-controls="hdc-gallery hdc-content" onClick={() => moveExample(1)}>
            <Next size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="hdc-selector" role="group" aria-label={text('selector')}>
          {examples.map((example, index) => <button type="button" key={example.key}
            aria-label={text(example.key + '.name')} aria-pressed={active === index} aria-controls="hdc-gallery hdc-content"
            onClick={() => setActive(index)}><span aria-hidden="true" /></button>)}
        </div>
      </div>
      {startLink}
    </div>
  </section>;
}
