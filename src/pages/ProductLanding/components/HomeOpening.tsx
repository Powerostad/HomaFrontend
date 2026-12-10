import { useEffect, useState, type RefObject } from 'react';
import './home-opening.css';

const minimumDisplayMs = 390;
const maximumWaitMs = 950;

export function HomeOpening({ poster }: { poster: RefObject<HTMLImageElement> }) {
  const [phase, setPhase] = useState<'waiting' | 'leaving' | 'finished'>('waiting');

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || window.location.hash.length > 1 || window.scrollY > 24) {
      setPhase('finished');
      return;
    }

    const started = performance.now();
    const image = poster.current;
    let readyTimer = 0;
    const leave = () => setPhase(phase => phase === 'finished' ? phase : 'leaving');
    const finish = () => {
      window.clearTimeout(readyTimer);
      readyTimer = window.setTimeout(leave, Math.max(0, minimumDisplayMs - (performance.now() - started)));
    };
    const deadline = window.setTimeout(leave, maximumWaitMs);
    if (image?.complete) finish();
    else {
      image?.addEventListener('load', finish, { once: true });
      image?.addEventListener('error', finish, { once: true });
    }

    return () => {
      window.clearTimeout(deadline);
      window.clearTimeout(readyTimer);
      image?.removeEventListener('load', finish);
      image?.removeEventListener('error', finish);
    };
  }, [poster]);

  if (phase === 'finished') return null;
  return (
    <div className="home-opening" data-phase={phase} aria-hidden="true"
      onAnimationEnd={event => {
        if (event.target === event.currentTarget) setPhase('finished');
      }}>
      <div className="home-opening-inner">
        <span className="home-opening-wordmark" dir="ltr">HOMA</span>
        <div className="home-opening-line" />
      </div>
    </div>
  );
}
