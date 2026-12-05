import { useSiteTranslation } from '@/i18n/siteCopy';
/**
 * BasketContext — unified shopping basket state.
 *
 * Server-authoritative: every mutation hits /api/basket/* and the response
 * (the full basket) replaces local state.
 *
 * Mutations are **serialized** through a promise chain so that responses are
 * always applied in submission order — concurrent adds/updates can never leave
 * the UI showing a stale basket. updateQuantity/removeItem additionally apply
 * an optimistic update for instant feedback, rolling back on failure.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';

import { basketService } from '@/services/basketService';
import {
  EMPTY_BASKET,
  type AddToBasketInput,
  type Basket,
  type CheckoutResult,
} from '@/types/basket';
import { trackEvent } from '@/utils/analytics';
import { AUTH_LOGIN_EVENT, AUTH_LOGOUT_EVENT, getAuthSessionId, isAuthStorageKey, type AuthSessionId } from '@/utils/apiClient';
import { useAuth } from './AuthContext';

interface BasketContextValue {
  basket: Basket;
  isLoading: boolean;
  isMutating: boolean;
  isOpen: boolean;
  itemCount: number;
  totalRial: number;
  priceDrift: boolean;
  hasUnavailable: boolean;
  openBasket: () => void;
  closeBasket: () => void;
  refresh: () => Promise<void>;
  addItem: (input: AddToBasketInput) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
  acceptPrice: (itemId: string) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clear: () => Promise<void>;
  mergeAfterLogin: (sessionId: string) => Promise<void>;
  checkout: (itemIds?: string[], shopId?: number, acceptChanges?: boolean) => Promise<CheckoutResult | null>;
  confirmCheckout: () => Promise<void>;
}

function createBasketScope(owner = getAuthSessionId()) {
  return { owner, chain: Promise.resolve() as Promise<unknown>, pending: 0, readVersion: 0 };
}

const BasketContext = createContext<BasketContextValue | undefined>(undefined);

export function BasketProvider({ children }: { children: ReactNode }) {
  const { siteText, siteValue } = useSiteTranslation();
  const { isInitialized } = useAuth();
  const [basket, setBasketState] = useState<Basket>(EMPTY_BASKET);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const loadedRef = useRef(false);
  // Mirror of `basket` for reading the latest value inside async callbacks.
  const basketRef = useRef<Basket>(EMPTY_BASKET);
  const [initialScope] = useState(createBasketScope);
  const scopeRef = useRef(initialScope);
  const isScopeCurrent = useCallback((scope: ReturnType<typeof createBasketScope>) => (
    scope === scopeRef.current && scope.owner === getAuthSessionId()
  ), []);

  const setBasket = useCallback((next: Basket) => {
    scopeRef.current.readVersion += 1;
    basketRef.current = next;
    setBasketState(next);
  }, []);

  /** Serialize mutations within one identity; never run queued work as another. */
  const runExclusive = useCallback(<T,>(stale: T, fn: (isCurrent: () => boolean, owner: AuthSessionId) => Promise<T>): Promise<T> => {
    const scope = scopeRef.current;
    const isCurrent = () => isScopeCurrent(scope);
    if (!isCurrent()) return Promise.resolve(stale);
    scope.pending += 1;
    setIsMutating(true);
    const result = scope.chain.then(async () => {
      if (!isCurrent()) return stale;
      scope.readVersion += 1;
      try {
        const value = await fn(isCurrent, scope.owner);
        return isCurrent() ? value : stale;
      } catch (error) {
        if (isCurrent()) throw error;
        return stale;
      }
    });
    scope.chain = result.catch(() => undefined).finally(() => {
      scope.pending -= 1;
      if (isCurrent() && scope.pending === 0) setIsMutating(false);
    });
    return result;
  }, [isScopeCurrent]);

  const refresh = useCallback(async () => {
    const scope = scopeRef.current;
    if (!isScopeCurrent(scope)) return;
    const version = ++scope.readVersion;
    try {
      const res = await basketService.fetchBasket(scope.owner);
      if (isScopeCurrent(scope) && version === scope.readVersion && res.success && res.data) setBasket(res.data);
    } finally {
      if (isScopeCurrent(scope)) setIsLoading(false);
    }
  }, [isScopeCurrent, setBasket]);

  // Hydrate after auth is known, including for anonymous visitors.
  useEffect(() => {
    if (!isInitialized || loadedRef.current) return;
    if (!isScopeCurrent(scopeRef.current)) scopeRef.current = createBasketScope();
    loadedRef.current = true;
    void refresh();
  }, [isInitialized, isScopeCurrent, refresh]);

  const openBasket = useCallback(() => setIsOpen(true), []);
  const closeBasket = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (input: AddToBasketInput): Promise<boolean> =>
      runExclusive(false, async (isCurrent, owner) => {
        const res = await basketService.addItem(input, owner);
        if (!isCurrent()) return false;
        if (res.success && res.data) {
          setBasket(res.data);
          trackEvent('basket_added', {
            product_unique_link: input.product_unique_link,
            source_context: input.source_context,
          });
          return true;
        }
        toast.error(res.error || siteText("خطا در افزودن به سبد خرید"));
        return false;
      }),
    [runExclusive, setBasket, siteText]
  );

  const updateQuantity = useCallback(
    (itemId: string, quantity: number): Promise<boolean> =>
      runExclusive(false, async (isCurrent, owner) => {
        const prev = basketRef.current;
        setBasket(applyQuantity(prev, itemId, quantity)); // optimistic
        const res = await basketService.updateQuantity(itemId, quantity, owner);
        if (!isCurrent()) return false;
        if (res.success && res.data) {
          setBasket(res.data);
          trackEvent('basket_qty_changed', { item_id: itemId, quantity });
          return true;
        } else {
          setBasket(prev); // rollback
          toast.error(res.error || siteText("خطا در به‌روزرسانی سبد خرید"));
          return false;
        }
      }),
    [runExclusive, setBasket, siteText]
  );

  const removeItem = useCallback(
    (itemId: string): Promise<void> =>
      runExclusive(undefined, async (isCurrent, owner) => {
        const prev = basketRef.current;
        setBasket(removeItemLocal(prev, itemId)); // optimistic
        const res = await basketService.removeItem(itemId, owner);
        if (!isCurrent()) return;
        if (res.success && res.data) {
          setBasket(res.data);
          trackEvent('basket_removed', { item_id: itemId });
        } else {
          setBasket(prev); // rollback
          toast.error(res.error || siteText("خطا در حذف آیتم"));
        }
      }),
    [runExclusive, setBasket, siteText]
  );

  const acceptPrice = useCallback(
    (itemId: string): Promise<void> =>
      runExclusive(undefined, async (isCurrent, owner) => {
        const res = await basketService.acceptPrice(itemId, owner);
        if (!isCurrent()) return;
        if (res.success && res.data) {
          setBasket(res.data);
          trackEvent('basket_price_drift_accepted', { item_id: itemId });
        } else {
          toast.error(res.error || siteText("خطا در تأیید قیمت"));
        }
      }),
    [runExclusive, setBasket, siteText]
  );

  const clear = useCallback(
    (): Promise<void> =>
      runExclusive(undefined, async (isCurrent, owner) => {
        const res = await basketService.clearBasket(owner);
        if (!isCurrent()) return;
        if (res.success && res.data) {
          setBasket(res.data);
        } else {
          toast.error(res.error || siteText("خطا در خالی کردن سبد خرید"));
        }
      }),
    [runExclusive, setBasket, siteText]
  );

  const mergeAfterLogin = useCallback(
    (sessionId: string): Promise<void> =>
      runExclusive(undefined, async (isCurrent, owner) => {
        const res = await basketService.mergeAnonymousBasket(sessionId, owner);
        if (!isCurrent()) return;
        if (res.success && res.data) {
          setBasket(res.data);
          if (res.data.item_count > 0) {
            trackEvent('basket_anon_merged', {
              item_count: res.data.item_count,
            });
          }
        } else {
          // Merge failed — tell the user (their guest items may not have
          // carried over) and fall back to the user's server-side basket.
          toast.error(res.error || siteText("خطا در ادغام سبد خرید"));
          await refresh();
        }
      }),
    [runExclusive, setBasket, refresh, siteText]
  );

  const checkout = useCallback(
    (itemIds?: string[], shopId?: number, acceptChanges = false): Promise<CheckoutResult | null> =>
      runExclusive(null, async (isCurrent, owner) => {
        const res = await basketService.checkout(owner, itemIds, shopId, acceptChanges);
        if (!isCurrent()) return null;
        if (res.success && res.data) {
          // A review-required result re-reads the basket so the price/availability
          // banners reflect the freshly-detected changes.
          if (res.data.requires_review) {
            await refresh();
          } else {
            trackEvent('basket_checkout_initiated', {
              shop_count: res.data.total_shops,
              item_count: res.data.total_items,
            });
          }
          return isCurrent() ? res.data : null;
        }
        toast.error(res.error || siteText("خطا در نهایی کردن خرید"));
        return null;
      }),
    [runExclusive, refresh, siteText]
  );

  const confirmCheckout = useCallback(
    (): Promise<void> =>
      runExclusive(undefined, async (isCurrent, owner) => {
        const res = await basketService.confirmCheckout(owner);
        if (!isCurrent()) return;
        // The basket is now CONVERTED; a fresh GET returns a new empty basket.
        if (res.success) {
          const fresh = await basketService.fetchBasket(owner);
          if (!isCurrent()) return;
          setBasket(fresh.success && fresh.data ? fresh.data : EMPTY_BASKET);
        }
      }),
    [runExclusive, setBasket]
  );

  useEffect(() => {
    const reset = () => {
      const scope = createBasketScope();
      scopeRef.current = scope;
      loadedRef.current = true;
      setBasket(EMPTY_BASKET);
      setIsLoading(true);
      setIsMutating(false);
      return scope;
    };
    const handleLogin = () => {
      const scope = reset();
      let sessionId: string | null = null;
      try {
        sessionId = localStorage.getItem('homa_session_id');
      } catch {
        // Storage unavailable.
      }
      if (sessionId) {
        void mergeAfterLogin(sessionId).finally(() => {
          if (isScopeCurrent(scope)) setIsLoading(false);
        });
      } else {
        void refresh();
      }
    };
    const handleLogout = () => {
      reset();
      void refresh();
    };
    const handleStorage = (event: StorageEvent) => {
      if (!isAuthStorageKey(event.key) && event.key !== 'homa_session_id') return;
      // Rotation preserves the generation; another tab's login doesn't merge twice.
      if (scopeRef.current.owner !== getAuthSessionId()) handleLogout();
    };
    window.addEventListener(AUTH_LOGIN_EVENT, handleLogin);
    window.addEventListener(AUTH_LOGOUT_EVENT, handleLogout);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(AUTH_LOGIN_EVENT, handleLogin);
      window.removeEventListener(AUTH_LOGOUT_EVENT, handleLogout);
      window.removeEventListener('storage', handleStorage);
    };
  }, [isScopeCurrent, mergeAfterLogin, refresh, setBasket]);

  const value: BasketContextValue = {
    basket,
    isLoading,
    isMutating,
    isOpen,
    itemCount: basket.item_count,
    totalRial: basket.total_rial,
    priceDrift: basket.price_drift,
    hasUnavailable: basket.has_unavailable,
    openBasket,
    closeBasket,
    refresh,
    addItem,
    updateQuantity,
    acceptPrice,
    removeItem,
    clear,
    mergeAfterLogin,
    checkout,
    confirmCheckout,
  };

  return (
    <BasketContext.Provider value={value}>{siteValue(children)}</BasketContext.Provider>
  );
}

export function useBasket(): BasketContextValue {
  const ctx = useContext(BasketContext);
  if (ctx === undefined) {
    throw new Error('useBasket must be used within a BasketProvider');
  }
  return ctx;
}

// --- local optimistic helpers --------------------------------------------

function applyQuantity(basket: Basket, itemId: string, quantity: number): Basket {
  return {
    ...basket,
    shop_groups: basket.shop_groups.map((g) => ({
      ...g,
      items: g.items.map((i) =>
        i.id === itemId
          ? { ...i, quantity, line_total_rial: i.snapshot_price_rial * quantity }
          : i
      ),
    })),
  };
}

function removeItemLocal(basket: Basket, itemId: string): Basket {
  return {
    ...basket,
    shop_groups: basket.shop_groups
      .map((g) => ({ ...g, items: g.items.filter((i) => i.id !== itemId) }))
      .filter((g) => g.items.length > 0),
  };
}
