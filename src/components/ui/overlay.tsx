/**
 * The canvas for this component is at tempo/designs/design-system/overlays/index.canvas.tsx.
 * If you adjust this component in any way, ensure the canvas and its asset
 * declaration stay consistent.
 */

import * as React from "react";
import { XIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "./button";
import { cn } from "./utils";

// Keep modal panels and their backdrops at the same layer so a later portal can
// cover an earlier panel (for example, basket checkout over the basket sheet).
export const overlayBackdropClass = "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-modal bg-black/50";

export function useOverlayDirection() {
  const { i18n } = useTranslation();
  const language = i18n?.language?.split('-')[0];
  return language === "en" || language === "tr" ? "ltr" : "rtl";
}

export const OverlayDismissButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button"> & { label?: string }
>(function OverlayDismissButton({ label, className, ...props }, ref) {
  const { t } = useTranslation();
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      type="button"
      aria-label={label ?? t("common.close", "بستن")}
      {...props}
      data-slot="overlay-dismiss"
      className={cn("absolute top-2 end-2 text-content-secondary hover:text-content-primary", className)}
    >
      <XIcon aria-hidden="true" />
    </Button>
  );
});

/** Preserve the opener for a controlled overlay without a single primitive trigger. */
export function useOverlayFocusReturn(fallback?: React.RefObject<HTMLElement>) {
  const opener = React.useRef<HTMLElement | null>(null);

  function rememberOpener(element = document.activeElement) {
    opener.current = element instanceof HTMLElement && element !== document.body ? element : null;
  }

  function restoreOpener(event: Event) {
    const target = opener.current;
    opener.current = null;
    const focusTarget = target?.isConnected && !target.matches(":disabled") ? target : fallback?.current;
    if (!focusTarget?.isConnected) return;
    event.preventDefault();
    focusTarget.focus({ preventScroll: true });
  }

  return { rememberOpener, restoreOpener };
}
