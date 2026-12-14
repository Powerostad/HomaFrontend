"use client";
/** The canvas for this component is at tempo/designs/design-system/feedback/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "./utils";

type ProgressProps = Omit<React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>, 'children' | 'asChild'> & {
  indicatorClassName?: string;
} & ({ 'aria-label': string } | { 'aria-labelledby': string });

function Progress({
  className,
  indicatorClassName,
  value,
  max = 100,
  ...props
}: ProgressProps) {
  const end = Number.isFinite(max) && max > 0 ? max : 100;
  const measured = typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.min(end, value))
    : null;

  return (
    <ProgressPrimitive.Root
      {...props}
      data-slot="progress"
      className={cn('bg-surface-muted relative h-2 w-full overflow-hidden rounded-full', className)}
      value={measured}
      max={end}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        aria-hidden="true"
        className={cn(
          'h-full bg-brand-primary',
          measured === null
            ? 'mx-auto w-1/3 rounded-full motion-safe:animate-pulse'
            : '[inline-size:var(--progress-fill)] motion-safe:transition-[inline-size] motion-safe:duration-300',
          indicatorClassName,
        )}
        style={measured === null ? undefined : { '--progress-fill': `${measured / end * 100}%` } as React.CSSProperties}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
