import { useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { OptimizedImage } from './OptimizedImage';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  className?: string;
  /** Set to true for LCP images (hero section) to prioritize loading */
  priority?: boolean;
  /** Set to true for below-fold images to enable lazy loading */
  lazy?: boolean;
  mobileVariant?: boolean;
  initialPosition?: number;
  beforeAlt?: string;
  afterAlt?: string;
  label?: string;
  labels?: { before: string; after: string };
  afterOverlay?: (position: number) => ReactNode;
}

export function BeforeAfterSlider({ beforeImage, afterImage, className = '', priority = false, lazy = false, mobileVariant = true, initialPosition = 35, beforeAlt, afterAlt, label, labels, afterOverlay }: BeforeAfterSliderProps) {
  const { t } = useTranslation();
  const [sliderPosition, setSliderPosition] = useState(initialPosition);

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none bg-black has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset ${className}`}
      style={{ '--compare-position': `${sliderPosition}%` } as CSSProperties}
      dir="ltr"
    >
      {/* Before Image (Full) - LCP element when priority is true */}
      <div className="absolute inset-0 w-full h-full" data-compare-layer>
        <OptimizedImage
          src={beforeImage}
          mobileVariant={mobileVariant}
          alt={beforeAlt ?? t('tryOn.result.before')}
          className="w-full h-full object-cover"
          priority={priority}
          lazy={lazy}
        />
      </div>

      {/* After Image (Clipped) */}
      <div
        className="absolute inset-0 w-full h-full"
        data-compare-layer
        style={{
          clipPath: 'inset(0 calc(100% - var(--compare-position)) 0 0)',
        }}
      >
        <OptimizedImage
          src={afterImage}
          mobileVariant={mobileVariant}
          alt={afterAlt ?? t('tryOn.result.after')}
          className="w-full h-full object-cover"
          lazy={lazy}
        />
      </div>

      {labels && <div className="before-after-labels" aria-hidden="true">
        <span style={{ visibility: sliderPosition > 20 ? 'visible' : 'hidden' }}>{labels.after}</span>
        <span style={{ visibility: sliderPosition < 92 ? 'visible' : 'hidden' }}>{labels.before}</span>
      </div>}

      <input
        type="range"
        min={0}
        max={100}
        value={sliderPosition}
        aria-label={label ?? t('landing.home.compareLabel')}
        onChange={event => setSliderPosition(event.currentTarget.valueAsNumber)}
        className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0 touch-pan-y"
      />

      {afterOverlay?.(sliderPosition)}

      {/* Slider Line */}
      <div
        className="absolute top-0 bottom-0 w-[1px] cursor-ew-resize z-20"
        data-compare-divider
        style={{ 
          left: 'var(--compare-position)',
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
        }}
        aria-hidden="true"
      >
        {/* Handle - Circular with Arrows (Reduced size for minimalist look) */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing group shadow-xl transition-all hover:scale-105 backdrop-blur-md"
          data-compare-handle
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.4)',
          }}
        >
          <ChevronsLeftRight className="w-4 h-4 text-black opacity-80" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
}
