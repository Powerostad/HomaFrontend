import { siteText } from '@/i18n/siteCopy';
/**
 * Auth Service - احراز هویت
 * مدیریت OTP، توکن‌ها و پروفایل کاربر
 */

import {
  transformBackendUser,
  type AuthTokens,
  type BackendUser,
  type CheckUserResponse,
  type CheckUserResult,
  type LoginResponse,
  type LoginResult,
  type OTPSendResponse,
  type OTPSendResult,
  type OTPVerifyResponse,
  type OTPVerifyResult,
  type ProfileResult,
  type ResetPasswordResponse,
  type ResetPasswordResult,
  type SetPasswordResponse,
  type SetPasswordResult,
  type StoredAuthState,
  type User,
} from '@/types/auth';
import {
  apiGet, apiPost, apiPut, clearAuthData, getAuthSessionId, getRefreshToken,
  installAuthSession, readStoredAuthState, refreshAccessToken, storeSessionUser,
} from '@/utils/apiClient';

// =============================================================================
// Phone Number Utilities
// =============================================================================

/**
 * Convert Persian/Arabic digits to English
 */
export function normalizePhoneNumber(input: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  let normalized = input;

  // Convert Persian digits
  for (let i = 0; i < 10; i++) {
    normalized = normalized.replace(new RegExp(persianDigits[i], 'g'), String(i));
  }

  // Convert Arabic digits
  for (let i = 0; i < 10; i++) {
    normalized = normalized.replace(new RegExp(arabicDigits[i], 'g'), String(i));
  }

  // Remove non-digit characters
  return normalized.replace(/\D/g, '');
}

/**
 * Validate Iranian phone number
 */
export function isValidPhoneNumber(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  // Iranian mobile: 09XXXXXXXXX (11 digits)
  return normalized.startsWith('09') && normalized.length === 11;
}

/**
 * Format phone number for API (add +98 prefix if needed)
 */
export function formatPhoneForAPI(phone: string): string {
  const normalized = normalizePhoneNumber(phone);
  // Backend accepts both 09XXXXXXXXX and +989XXXXXXXXX
  // We'll use the 09 format as it's more common for users
  return normalized;
}

// =============================================================================
// Storage Helpers
// =============================================================================

/**
 * Store complete auth state (user + tokens + expiry)
 */
export function storeAuthState(user: User, tokens: AuthTokens): void {
  installAuthSession(tokens, user);
}

/**
 * Get stored auth state
 */
export function getStoredAuthState(): StoredAuthState | null {
  return readStoredAuthState();
}

/**
 * Update stored user data (without changing tokens)
 */
export function updateStoredUser(user: User): void {
  storeSessionUser(user, getAuthSessionId());
}

/**
 * Check if access token is expired
 */
export function isTokenExpired(): boolean {
  const state = getStoredAuthState();
  if (!state) return true;
  return Date.now() >= state.expiresAt;
}

// =============================================================================
// OTP Service
// =============================================================================

/**
 * Send OTP to phone number
 */
export async function sendOTP(phone: string): Promise<OTPSendResult> {
  const normalizedPhone = formatPhoneForAPI(phone);

  const response = await apiPost<OTPSendResponse>(
    '/users/otp/send/',
    {
      phone_number: normalizedPhone,
      purpose: 'login',
    },
    { skipAuth: true, skipRetryOn401: true }
  );

  if (response.success && response.data) {
    return {
      success: true,
      expiresIn: response.data.expires_in_seconds,
    };
  }

  // Parse specific error messages
  let errorMessage = response.error || siteText("خطا در ارسال کد تایید");

  // Rate limiting error
  if (response.statusCode === 429) {
    errorMessage = siteText("تعداد درخواست‌های شما از حد مجاز گذشته است. لطفا بعدا تلاش کنید");
  }

  return {
    success: false,
    error: errorMessage,
  };
}

/**
 * Verify OTP and login
 */
export async function verifyOTP(phone: string, otpCode: string): Promise<OTPVerifyResult> {
  const normalizedPhone = formatPhoneForAPI(phone);

  const owner = getAuthSessionId();
  const response = await apiPost<OTPVerifyResponse>(
    '/users/otp/verify/',
    {
      phone_number: normalizedPhone,
      otp_code: otpCode,
      purpose: 'login',
    },
    { skipAuth: true, skipRetryOn401: true }
  );

  if (owner !== getAuthSessionId()) return { success: false };

  if (response.success && response.data) {
    const user = transformBackendUser(response.data.user);
    const tokens = response.data.tokens;

    // Store auth state
    storeAuthState(user, tokens);

    return {
      success: true,
      user,
      tokens,
    };
  }

  // Parse specific error messages
  let errorMessage = response.error || siteText("کد تایید نامعتبر است");
  let remainingAttempts: number | undefined;

  // Extract remaining attempts from error message
  // Backend format: "کد تایید نامعتبر است. X تلاش باقی مانده"
  const attemptsMatch = response.error?.match(/(\d+)\s*تلاش باقی مانده/);
  if (attemptsMatch) {
    remainingAttempts = parseInt(attemptsMatch[1]);
  }

  // OTP expired (410 Gone)
  if (response.statusCode === 410) {
    errorMessage = siteText("کد تایید منقضی شده است. لطفا کد جدید درخواست کنید");
  }

  // Max attempts exceeded
  if (response.error?.includes('حد مجاز')) {
    errorMessage = siteText("تعداد تلاش‌های شما از حد مجاز گذشته است. لطفا کد جدید درخواست کنید");
    remainingAttempts = 0;
  }

  return {
    success: false,
    error: errorMessage,
    remainingAttempts,
  };
}

/**
 * Resend OTP
 */
export async function resendOTP(phone: string): Promise<OTPSendResult> {
  const normalizedPhone = formatPhoneForAPI(phone);

  const response = await apiPost<OTPSendResponse>(
    '/users/otp/resend/',
    {
      phone_number: normalizedPhone,
      purpose: 'login',
    },
    { skipAuth: true, skipRetryOn401: true }
  );

  if (response.success && response.data) {
    return {
      success: true,
      expiresIn: response.data.expires_in_seconds,
    };
  }

  let errorMessage = response.error || siteText("خطا در ارسال مجدد کد تایید");

  if (response.statusCode === 429) {
    errorMessage = siteText("تعداد درخواست‌های شما از حد مجاز گذشته است. لطفا بعدا تلاش کنید");
  }

  return {
    success: false,
    error: errorMessage,
  };
}

/**
 * Check if user exists and has password (for password auth mode)
 */
export async function checkUser(phone: string): Promise<CheckUserResult> {
  const normalizedPhone = formatPhoneForAPI(phone);

  const response = await apiPost<CheckUserResponse>(
    '/users/otp/send/',
    {
      phone_number: normalizedPhone,
      check_only: true,
    },
    { skipAuth: true, skipRetryOn401: true }
  );

  if (response.success && response.data) {
    return {
      success: true,
      exists: response.data.user_exists,
      hasPassword: response.data.has_password,
      phoneNumber: response.data.phone_number,
    };
  }

  return {
    success: false,
    error: response.error || siteText("خطا در بررسی کاربر"),
  };
}

/**
 * Set password for existing OTP user (who has no password)
 */
export async function setPassword(
  phone: string,
  password: string,
  confirmPassword: string
): Promise<SetPasswordResult> {
  const normalizedPhone = formatPhoneForAPI(phone);

  const owner = getAuthSessionId();
  const response = await apiPost<SetPasswordResponse>(
    '/users/password/set/',
    {
      phone_number: normalizedPhone,
      password: password,
      confirm_password: confirmPassword,
    },
    { skipAuth: true, skipRetryOn401: true }
  );

  if (owner !== getAuthSessionId()) return { success: false };

  if (response.success && response.data) {
    const user = transformBackendUser(response.data.user);
    const tokens = response.data.tokens;

    // Store auth state
    storeAuthState(user, tokens);

    return {
      success: true,
      user,
      tokens,
    };
  }

  // Parse specific error messages
  let errorMessage = response.error || siteText("خطا در تنظیم رمز عبور");

  // User already has password
  if (response.error?.includes('قبلاً رمز عبور')) {
    errorMessage = siteText("این کاربر قبلاً رمز عبور دارد. از صفحه ورود استفاده کنید");
  }

  // User not found
  if (response.statusCode === 404) {
    errorMessage = siteText("کاربری با این شماره تلفن یافت نشد");
  }

  // Password validation errors
  if (response.error?.includes('رمزهای عبور')) {
    errorMessage = siteText("رمز عبور و تکرار آن یکسان نیست");
  }

  return {
    success: false,
    error: errorMessage,
  };
}

// =============================================================================
// Password Authentication
// =============================================================================

/**
 * Login with phone number and password
 */
export async function loginWithPassword(phone: string, password: string): Promise<LoginResult> {
  const normalizedPhone = formatPhoneForAPI(phone);

  const owner = getAuthSessionId();
  const response = await apiPost<LoginResponse>(
    '/users/login/',
    {
      phone_number: normalizedPhone,
      password: password,
    },
    { skipAuth: true, skipRetryOn401: true }
  );

  if (owner !== getAuthSessionId()) return { success: false };

  if (response.success && response.data) {
    const user = transformBackendUser(response.data.user);
    const tokens = response.data.tokens;

    // Store auth state
    storeAuthState(user, tokens);

    return {
      success: true,
      user,
      tokens,
    };
  }

  // Parse specific error messages - use generic message for security
  let errorMessage = siteText("شماره موبایل یا رمز عبور اشتباه است");

  // Rate limiting / account locked
  if (response.statusCode === 429) {
    errorMessage = siteText("حساب شما موقتاً مسدود شده. لطفاً بعداً تلاش کنید");
  }

  // Network error
  if (response.statusCode === 0) {
    errorMessage = siteText("خطا در برقراری ارتباط با سرور");
  }

  return {
    success: false,
    error: errorMessage,
  };
}

/**
 * Send OTP for password reset
 */
export async function sendOTPForReset(phone: string): Promise<OTPSendResult> {
  const normalizedPhone = formatPhoneForAPI(phone);

  const response = await apiPost<OTPSendResponse>(
    '/users/otp/send/',
    {
      phone_number: normalizedPhone,
      purpose: 'reset_password',
    },
    { skipAuth: true, skipRetryOn401: true }
  );

  if (response.success && response.data) {
    return {
      success: true,
      expiresIn: response.data.expires_in_seconds,
    };
  }

  let errorMessage = response.error || siteText("خطا در ارسال کد تایید");

  if (response.statusCode === 429) {
    errorMessage = siteText("تعداد درخواست‌های شما از حد مجاز گذشته است. لطفا بعدا تلاش کنید");
  }

  return {
    success: false,
    error: errorMessage,
  };
}

/**
 * Reset password with OTP verification
 */
export async function resetPassword(
  phone: string,
  otpCode: string,
  newPassword: string
): Promise<ResetPasswordResult> {
  const normalizedPhone = formatPhoneForAPI(phone);

  const response = await apiPost<ResetPasswordResponse>(
    '/users/password/reset/',
    {
      phone_number: normalizedPhone,
      otp_code: otpCode,
      new_password: newPassword,
      confirm_password: newPassword,
    },
    { skipAuth: true, skipRetryOn401: true }
  );

  if (response.success) {
    return {
      success: true,
    };
  }

  // Parse specific error messages
  let errorMessage = response.error || siteText("خطا در تغییر رمز عبور");

  // Invalid OTP
  if (response.statusCode === 400 && response.error?.includes('کد')) {
    errorMessage = siteText("کد تایید نامعتبر است");
  }

  // OTP expired
  if (response.statusCode === 410) {
    errorMessage = siteText("کد تایید منقضی شده است. لطفا کد جدید درخواست کنید");
  }

  return {
    success: false,
    error: errorMessage,
  };
}

// =============================================================================
// Token Management
// =============================================================================

/**
 * Refresh access token
 */
export async function refreshToken(): Promise<string | null> {
  // Share the API client's refresh flight with 401 recovery so both callers
  // use the same rotation, expiry update, and definitive-rejection handling.
  return refreshAccessToken();
}

// =============================================================================
// Profile Operations
// =============================================================================

/**
 * Get current user profile
 */
export async function getProfile(): Promise<ProfileResult> {
  const owner = getAuthSessionId();
  const response = await apiGet<BackendUser>('/users/profile/');

  if (owner !== getAuthSessionId()) return { success: false };

  if (response.success && response.data) {
    const user = transformBackendUser(response.data);
    storeSessionUser(user, owner);
    return {
      success: true,
      user,
    };
  }

  return {
    success: false,
    error: response.error || siteText("خطا در دریافت اطلاعات پروفایل"),
  };
}

/**
 * Update user profile
 */
export async function updateProfile(name: string): Promise<ProfileResult> {
  const owner = getAuthSessionId();
  const response = await apiPut<BackendUser>('/users/profile/', { name });

  if (owner !== getAuthSessionId()) return { success: false };

  if (response.success && response.data) {
    const user = transformBackendUser(response.data);
    storeSessionUser(user, owner);
    return {
      success: true,
      user,
    };
  }

  return {
    success: false,
    error: response.error || siteText("خطا در به‌روزرسانی پروفایل"),
  };
}

// =============================================================================
// Session Management
// =============================================================================

/**
 * Logout user (invalidate refresh token)
 */
export async function logout(allDevices: boolean = false): Promise<void> {
  const refreshTokenValue = getRefreshToken();

  if (refreshTokenValue) {
    // Best effort - don't wait or handle errors
    apiPost(
      '/users/logout/',
      {
        refresh_token: refreshTokenValue,
        all_devices: allDevices,
      },
      { skipRetryOn401: true }
    ).catch(() => {
      // Ignore errors - we're logging out anyway
    });
  }

  // Always clear local auth data
  clearAuthData(true);
}

// =============================================================================
// Auth Service Object (for backwards compatibility)
// =============================================================================

export const authService = {
  // Phone utilities
  normalizePhoneNumber,
  isValidPhoneNumber,
  formatPhoneForAPI,

  // OTP flow
  sendOTP,
  verifyOTP,
  resendOTP,

  // Password authentication
  loginWithPassword,
  sendOTPForReset,
  resetPassword,
  checkUser,
  setPassword,

  // Token management
  refreshToken,

  // Profile
  getProfile,
  updateProfile,

  // Session
  logout,

  // Storage
  storeAuthState,
  getStoredAuthState,
  updateStoredUser,
  isTokenExpired,
  clearAuth: clearAuthData,
};

export default authService;
