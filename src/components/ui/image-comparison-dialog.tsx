/**
 * The canvas for this component is at tempo/designs/design-system/overlays/index.canvas.tsx.
 * If you adjust this component in any way, ensure the canvas and its asset
 * declaration stay consistent.
 */

import { X } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';

import { Dialog, DialogClose, DialogContent, DialogTitle } from './dialog';
import { cn } from './utils';

export function ImageComparisonDialog({
  open, onClose, opener, fallbackFocus, title, closeLabel, comparison, renderResult, dir, details,
}: {
  open: boolean;
  onClose: () => void;
  opener: RefObject<HTMLButtonElement>;
  fallbackFocus?: RefObject<HTMLElement>;
  title: string;
  closeLabel: string;
  renderResult: (className: string) => ReactNode;
  comparison?: {
    afterLabel: string;
    beforeLabel: string;
    originalSelected: boolean;
    onSelectOriginal: (original: boolean) => void;
    renderOriginal?: (className: string) => ReactNode;
    showUnavailableOriginal?: boolean;
  };
  dir: 'ltr' | 'rtl';
  details?: ReactNode;
}) {
  const renderOriginal = comparison?.renderOriginal;
  const originalVisible = !!renderOriginal && !!comparison?.originalSelected;
  const options = comparison && (renderOriginal || comparison.showUnavailableOriginal) ? comparison : undefined;
  const layer = 'block size-full object-contain';
  const layerClass = 'absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none';
  const option = (selected: boolean) => cn(
    'min-h-12 rounded-full px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-10',
    selected ? 'bg-white text-black' : 'text-white/80 hover:text-white disabled:opacity-40',
  );

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent
        dir={dir}
        closeLabel={null}
        aria-describedby={undefined}
        overlayClassName="bg-black/95 backdrop-blur-2xl"
        className="inset-0 flex size-full max-w-none translate-x-0 translate-y-0 flex-col items-center justify-center gap-4 overflow-auto rounded-none border-0 bg-transparent px-4 pt-20 pb-4 shadow-none sm:max-w-none md:gap-8 md:px-12 motion-reduce:animate-none"
        onCloseAutoFocus={(event) => {
          for (const target of [opener.current, fallbackFocus?.current]) {
            if (!target?.isConnected) continue;
            target.focus();
            if (document.activeElement === target) {
              event.preventDefault();
              break;
            }
          }
        }}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogClose aria-label={closeLabel} className="absolute end-4 top-4 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:end-8 md:top-8">
          <X aria-hidden="true" size={24} />
        </DialogClose>
        {options ? (
          <div className="relative min-h-0 w-full flex-1 overflow-hidden rounded-xl border border-white/10 shadow-xl">
            <div className={cn(layerClass, originalVisible && 'opacity-0')} aria-hidden={originalVisible || undefined}>
              {renderResult(layer)}
            </div>
            {renderOriginal && (
              <div className={cn(layerClass, !originalVisible && 'opacity-0')} aria-hidden={!originalVisible || undefined}>
                {renderOriginal(layer)}
              </div>
            )}
          </div>
        ) : renderResult('block min-h-0 max-h-[85dvh] max-w-full rounded-xl object-contain')}
        {options && (
          <div className="flex shrink-0 flex-wrap justify-center rounded-full border border-white/20 bg-white/10 p-1">
            <button type="button" className={option(!originalVisible)} aria-pressed={!originalVisible} onClick={() => options.onSelectOriginal(false)}>{options.afterLabel}</button>
            <button type="button" className={option(originalVisible)} aria-pressed={originalVisible} disabled={!renderOriginal} onClick={() => options.onSelectOriginal(true)}>{options.beforeLabel}</button>
          </div>
        )}
        {details}
      </DialogContent>
    </Dialog>
  );
}
