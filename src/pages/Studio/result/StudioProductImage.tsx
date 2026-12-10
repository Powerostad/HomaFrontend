import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthenticatedImage } from '@/components/figma/AuthenticatedImage';

export function useStudioProductImage() {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  return {
    failed,
    image: (src: string, alt: string, className?: string) =>
      <AuthenticatedImage key={`${src}:${attempt}`} src={src} alt={alt} loading="lazy"
        className={className} onLoad={() => setFailed(false)} onError={() => setFailed(true)} />,
    retry: failed && <button type="button" className="studio-text-button studio-product-image-retry"
      onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>
      {t('studioProductDraft.retryImage')}
    </button>,
  };
}
