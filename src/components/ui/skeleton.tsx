/** The canvas for this component is at tempo/designs/design-system/feedback/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */
import { cn } from "./utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={cn("bg-surface-muted motion-safe:animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };
