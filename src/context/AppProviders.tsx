import { ReactNode, useEffect } from "react";
import { AuthProvider } from "./AuthContext";
import { ProductProvider } from "./ProductContext";
import { UploadProvider } from "./UploadContext";
import { StudioProvider } from "./StudioContext";
import { FeedbackProvider } from "./FeedbackContext";
import { SessionProvider } from "./SessionContext";
import { BasketProvider } from "./BasketContext";
import { RealtimeProvider } from "./RealtimeContext";
import { startTryOnDraftCleanup } from "@/pages/TryOn/tryOnFlow";

/**
 * AppProviders - Combines all context providers
 *
 * Provider order matters! Inner providers can access outer provider values.
 * Order: Session > Auth > Realtime > Basket > Product > Upload > Studio > Feedback
 *
 * BasketProvider sits below Auth (login dispatches an event the basket listens
 * for) and above Studio (Studio's collection UI reads the server basket).
 */
export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(startTryOnDraftCleanup, []);
  return (
    <SessionProvider>
      <AuthProvider>
        <RealtimeProvider>
          <BasketProvider>
            <ProductProvider>
              <UploadProvider>
                <StudioProvider>
                  <FeedbackProvider>
                    {children}
                  </FeedbackProvider>
                </StudioProvider>
              </UploadProvider>
            </ProductProvider>
          </BasketProvider>
        </RealtimeProvider>
      </AuthProvider>
    </SessionProvider>
  );
}

// Re-export all hooks for convenient importing
export { useAuth } from "./AuthContext";
export { useProduct } from "./ProductContext";
export { useUpload } from "./UploadContext";
export { useStudio } from "./StudioContext";
export { useFeedback } from "./FeedbackContext";
export { useSession } from "./SessionContext";
export { useBasket } from "./BasketContext";
export { useRealtime } from "./RealtimeContext";

// Re-export types
export type { User } from "./AuthContext";
export type { ProductVariant } from "./ProductContext";
export type { FeedbackRating, PendingAction } from "./FeedbackContext";
