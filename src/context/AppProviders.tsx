import { ReactNode, useEffect } from "react";
import { AuthProvider } from "./AuthContext";
import { ProductProvider } from "./ProductContext";
import { SessionProvider } from "./SessionContext";
import { BasketProvider } from "./BasketContext";
import { RealtimeProvider } from "./RealtimeContext";
import { startTryOnDraftCleanup } from "@/pages/TryOn/tryOnFlow";

/**
 * AppProviders - Combines all context providers
 *
 * Provider order matters! Inner providers can access outer provider values.
 * Order: Session > Auth > Realtime > Basket > Product
 *
 * BasketProvider sits below Auth (login dispatches an event the basket listens
 * for).
 */
export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(startTryOnDraftCleanup, []);
  return (
    <SessionProvider>
      <AuthProvider>
        <RealtimeProvider>
          <BasketProvider>
            <ProductProvider>
              {children}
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
export { useSession } from "./SessionContext";
export { useBasket } from "./BasketContext";
export { useRealtime } from "./RealtimeContext";

// Re-export types
export type { User } from "./AuthContext";
export type { ProductVariant } from "./ProductContext";
