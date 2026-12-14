/** The canvas for this component is at tempo/designs/design-system/feedback/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */
import { useEffect, useState, type ComponentProps } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from './utils';

type LoadingStatusProps = Pick<ComponentProps<'div'>, 'children' | 'className'> & {
  as?: 'div' | 'p' | 'span';
};

// Keep the status mounted across updates where possible, outside any aria-busy region.
export function LoadingStatus({ as: Element = 'div', children, className }: LoadingStatusProps) {
  return <Element className={className} role="status" aria-live="polite" aria-atomic="true">{children}</Element>;
}

export function LoadingAnnouncement({ children }: Pick<LoadingStatusProps, 'children'>) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Register the empty live region before inserting text on a loading screen's first mount.
    const timer = window.setTimeout(() => setReady(true), 100);
    return () => window.clearTimeout(timer);
  }, []);
  return <LoadingStatus as="span" className="sr-only">{ready ? children : null}</LoadingStatus>;
}

type SpinnerProps = Pick<ComponentProps<typeof Loader2>, 'className' | 'size' | 'strokeWidth' | 'style'>;

export function Spinner({ className, ...props }: SpinnerProps) {
  return <Loader2 {...props} className={cn('motion-safe:animate-spin', className)} aria-hidden="true" focusable="false" />;
}

export function SpinnerRing() {
  return <span className="inline-block h-5 w-5 rounded-full border-2 border-current/20 border-t-current motion-safe:animate-spin" aria-hidden="true" />;
}
