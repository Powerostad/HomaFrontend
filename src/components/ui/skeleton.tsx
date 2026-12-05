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
