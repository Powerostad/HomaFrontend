import { useSiteTranslation } from '@/i18n/siteCopy';
/**
 * AuthContext - مدیریت احراز هویت کاربر
 *
 * Features:
 * - JWT token management
 * - Auto-restore session from localStorage
 * - Auto-refresh expired tokens on init
 * - Loading states for UI feedback
 */

import { trackAuthEvent } from '@/analytics/events';
import {
  getProfile as authGetProfile,
  logout as authLogout,
  updateProfile as authUpdateProfile,
  getStoredAuthState,
  isTokenExpired,
  refreshToken,
  storeAuthState,
} from '@/services/authService';
import { type AuthContextType, type AuthTokens, type User } from '@/types/auth';
import { AUTH_LOGIN_EVENT, AUTH_LOGOUT_EVENT, getAuthSessionId, getStoredTokens, isAuthStorageKey } from '@/utils/apiClient';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

// Re-export User type for backwards compatibility
export type { User } from '@/types/auth';

// =============================================================================
// Context
// =============================================================================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// =============================================================================
// Provider
// =============================================================================

export function AuthProvider({ children }: { children: ReactNode }) {
  const { siteText, siteValue } = useSiteTranslation();
  // Core state
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const ownerRef = useRef(getAuthSessionId());

  // ==========================================================================
  // Initialize auth state on mount
  // ==========================================================================
  useEffect(() => {
    const owner = getAuthSessionId();
    let mounted = true;
    const isCurrent = () => mounted && getAuthSessionId() === owner;
    const restoreSavedUser = () => {
      if (isCurrent()) setUser(getStoredAuthState()?.user ?? null);
    };
    const initAuth = async () => {
      try {
        if (!getStoredAuthState()) return;
        if (isTokenExpired() && !(await refreshToken())) {
          // Transient failures leave saved credentials available for recovery.
          restoreSavedUser();
          return;
        }
        if (!isCurrent()) return;
        const result = await authGetProfile();
        if (!isCurrent()) return;
        if (result.success && result.user) setUser(result.user);
        else restoreSavedUser();
      } catch {
        restoreSavedUser();
      } finally {
        if (mounted) setIsInitialized(true);
      }
    };

    const handleForcedLogout = () => {
      ownerRef.current = getAuthSessionId();
      // A replacement login may already be visible when the event is delivered.
      setUser(getStoredTokens() ? getStoredAuthState()?.user ?? null : null);
      setIsLoading(false);
      setIsInitialized(true);
    };
    const handleStorage = (event: StorageEvent) => {
      if (!isAuthStorageKey(event.key)) return;
      const nextOwner = getAuthSessionId();
      if (ownerRef.current !== nextOwner) {
        ownerRef.current = nextOwner;
        setIsLoading(false);
        setIsInitialized(true);
      }
      setUser(getStoredAuthState()?.user ?? null);
    };
    window.addEventListener(AUTH_LOGOUT_EVENT, handleForcedLogout);
    window.addEventListener('storage', handleStorage);
    void initAuth();
    return () => {
      mounted = false;
      window.removeEventListener(AUTH_LOGOUT_EVENT, handleForcedLogout);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // ==========================================================================
  // Actions
  // ==========================================================================

  /**
   * Login with user data and tokens from OTP verification
   * Optionally fetches fresh profile to ensure we have latest data
   */
  const login = useCallback(async (userData: User, tokens: AuthTokens) => {
    storeAuthState(userData, tokens);
    const owner = getAuthSessionId();
    ownerRef.current = owner;
    setUser(userData);
    setIsLoading(false);
    setIsInitialized(true);
    trackAuthEvent({ step: 'login_success' });
    window.dispatchEvent(new CustomEvent(AUTH_LOGIN_EVENT));

    void authGetProfile().then((result) => {
      if (getAuthSessionId() === owner && result.success && result.user) setUser(result.user);
    }).catch(() => {
      // Login data is already available if the profile request fails.
    });
  }, []);

  const logout = useCallback(async () => {
    // authLogout invalidates storage and notifies listeners before yielding.
    try {
      await authLogout();
      trackAuthEvent({ step: 'logout' });
    } catch {
      console.error('[Auth] Logout failed');
    }
  }, []);

  const updateProfile = useCallback(async (name: string) => {
    const owner = getAuthSessionId();
    setIsLoading(true);
    try {
      const result = await authUpdateProfile(name);
      if (getAuthSessionId() !== owner) return;
      if (result.success && result.user) setUser(result.user);
      else throw new Error(result.error || siteText("خطا در به‌روزرسانی پروفایل"));
    } finally {
      if (getAuthSessionId() === owner) setIsLoading(false);
    }
  }, [siteText]);

  /**
   * Get current access token (for manual use if needed)
   */
  const getAccessToken = useCallback((): string | null => {
    const tokens = getStoredTokens();
    return tokens?.access || null;
  }, []);

  /**
   * Manually refresh access token (for rare edge cases)
   */
  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    return refreshToken();
  }, []);

  // ==========================================================================
  // Context Value
  // ==========================================================================

  const value: AuthContextType = {
    // State
    user,
    isLoggedIn: !!user,
    isLoading,
    isInitialized,

    // Actions
    login,
    logout,
    updateProfile,
    getAccessToken,
    refreshAccessToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {siteValue(children)}
    </AuthContext.Provider>
  );
}

// =============================================================================
// Hook
// =============================================================================

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// =============================================================================
// Backwards Compatibility
// =============================================================================

/**
 * @deprecated Use login(user, tokens) instead
 * This is kept for backwards compatibility with old code
 */
export function useAuthLegacy() {
  const auth = useAuth();

  return {
    ...auth,
    // Old setUser behavior (without tokens) - for migration period
    setUser: (userData: User | null) => {
      console.warn('[Auth] setUser is deprecated. Use login(user, tokens) instead.');
      if (userData) {
        // Create placeholder tokens - this won't work with real backend
        const placeholderTokens: AuthTokens = {
          access: `placeholder_${userData.id}`,
          refresh: `placeholder_refresh_${userData.id}`,
        };
        auth.login(userData, placeholderTokens);
      } else {
        auth.logout();
      }
    },
  };
}
