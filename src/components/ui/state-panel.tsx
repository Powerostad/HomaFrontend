/** The canvas for this component is at tempo/designs/design-system/feedback/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

import { cn } from './utils';

type StatePanelProps = {
  title: string;
  description?: string;
  icon: LucideIcon;
  tone?: 'neutral' | 'error';
  heading?: 'h1' | 'h2' | 'h3';
  actions?: ReactNode;
};

export function StatePanel({
  title,
  description,
  icon: Icon,
  tone = 'neutral',
  heading: Heading = 'h2',
  actions,
}: StatePanelProps) {
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-6 px-4 py-12 text-center sm:px-8 sm:py-20">
      <div className={cn('grid size-24 place-items-center rounded-full', tone === 'error'
        ? 'bg-destructive/10 text-destructive'
        : 'bg-secondary text-muted-foreground')}>
        <Icon size={48} strokeWidth={1} aria-hidden="true" />
      </div>
      <div className="flex max-w-sm min-w-0 flex-col gap-2 wrap-anywhere" role={tone === 'error' ? 'alert' : undefined}>
        <Heading className="text-lg font-bold text-foreground">{title}</Heading>
        {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex w-full flex-wrap justify-center gap-3 [&>[data-slot=button]]:min-h-11 [&>[data-slot=button]]:max-w-full [&>[data-slot=button]]:whitespace-normal [&>[data-slot=button]]:wrap-anywhere">{actions}</div>}
    </div>
  );
}
