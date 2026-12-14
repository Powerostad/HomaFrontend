import { useSiteTranslation } from '@/i18n/siteCopy';
import { useState } from 'react';

interface OptimizedImageProps {
  src: string;              // Original path with extension (e.g., /images/hero/before.png)
  alt: string;
  className?: string;
  priority?: boolean;       // true for LCP images (adds fetchpriority="high")
  lazy?: boolean;           // true for below-fold images
  mobileVariant?: boolean;  // Set false for assets without a -mobile.webp sibling
}

/**
 * Optimized image component with WebP support and mobile variants.
 *
 * Expects images to exist as:
 * - {basePath}.webp (desktop WebP)
 * - {basePath}-mobile.webp (mobile WebP, max 768px)
 * - Original file as fallback
 *
 * @example
 * // For LCP image (hero)
 * <OptimizedImage src="/images/hero/before.png" alt="Before" priority />
 *
 * // For below-fold images
 * <OptimizedImage src="/images/comparison/rug/before.jpg" alt="Before" lazy />
  * The canvas for this component is at tempo/designs/design-system/content-and-data/index.canvas.tsx.
 * If you adjust this component in any way, ensure the canvas and its asset
 * declaration stay consistent.
 */
export function OptimizedImage({
  src,
  alt,
  className = '',
  priority = false,
  lazy = false,
  mobileVariant = true,
}: OptimizedImageProps) {
  const { siteValue } = useSiteTranslation();
  const [error, setError] = useState(false);

  // The webp/-mobile.webp sibling convention only exists for local static
  // assets in public/. Remote/CDN URLs (and any URL with a query string, e.g.
  // ?v= cache-bust or a presigned signature) have their variants elsewhere —
  // munging the extension would point at a non-existent object (404 + wasted
  // fetch), so serve those as a plain <img>.
  const isRemote = /^https?:\/\//.test(src) || src.includes('?');

  // Extract base path and extension
  const lastDot = src.lastIndexOf('.');
  const basePath = lastDot > 0 ? src.substring(0, lastDot) : src;

  // WebP paths
  const webpSrc = `${basePath}.webp`;
  const webpMobileSrc = `${basePath}-mobile.webp`;

  if (isRemote || error) {
    // Fallback to original format if WebP fails
    return (
      <img
        src={src}
        alt={siteValue(alt)}
        className={className}
        loading={lazy ? 'lazy' : undefined}
        decoding={priority ? 'sync' : 'async'}
        // Lowercase: React 18 treats camelCase `fetchPriority` as an unknown
        // DOM prop and warns on every SSR render; the lowercase attribute is
        // passed through to HTML in both React 18 and 19.
        {...(priority ? { fetchpriority: 'high' } : {})}
        draggable={false}
      />
    );
  }

  return (
    <picture>
      {/* Mobile WebP (smaller file for viewports < 768px) */}
      {mobileVariant && <source
        media="(max-width: 767px)"
        srcSet={webpMobileSrc}
        type="image/webp"
      />}
      {/* Desktop WebP */}
      <source
        srcSet={webpSrc}
        type="image/webp"
      />
      {/* Fallback to original format */}
      <img
        src={src}
        alt={siteValue(alt)}
        className={className}
        loading={lazy ? 'lazy' : undefined}
        decoding={priority ? 'sync' : 'async'}
        {...(priority ? { fetchpriority: 'high' } : {})}
        onError={() => setError(true)}
        draggable={false}
      />
    </picture>
  );
}
