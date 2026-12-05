import { siteText } from '@/i18n/siteCopy';
import { apiConfig, apiUpload, getStoredTokens } from '@/utils/apiClient';
import { convertHeicToJpeg } from '@/utils/imageConversion';
export { normalizeImagePlacementMarker } from './placementMarkers';
export type { ImagePlacementMarker } from './placementMarkers';

// =============================================================================
// Types - Backend Response Formats
// =============================================================================

/**
 * Session processing status
 * pending → analyzing → generating → [retrying] → matching → ready (or failed)
 * 'retrying' means the AI provider returned 503 and the task is waiting to retry
 */
export type SessionStatus =
  | 'pending'
  | 'analyzing'
  | 'generating'
  | 'retrying'
  | 'matching'
  | 'ready'
  | 'failed';

/**
 * Create session response
 * POST /recommendations/sessions/
 */
export interface CreateSessionResponse {
  session_id: string;
  status: SessionStatus;
}

export interface CreditSummary {
  free_generations_remaining: number;
  paid_generations_balance: number;
  total_available_generations: number;
  free_generations_granted: number;
  free_generations_used: number;
  total_paid_generations_added: number;
  total_paid_generations_used: number;
}

export interface ImageCreditRequestResponse {
  id: string;
  source: 'web' | 'bale' | 'telegram';
  placement: 'limit_wall' | 'no_image_result_hero' | 'no_image_result_products';
  status: 'pending' | 'approved' | 'rejected' | 'fulfilled' | 'cancelled';
  requested_generations: number;
  pending_request_id: string | null;
  redesign_session_id: string | null;
  already_requested?: boolean;
}

export interface CreditRequiredResponse {
  status: 'credit_required';
  pending_request_id: string;
  allow_continue_without_image: boolean;
  credit_summary: CreditSummary;
  existing_credit_request?: ImageCreditRequestResponse | null;
}

export interface CreateRedesignSessionOptions {
  roomType?: string;
  preferredStyle?: string;
  preferredColors?: string[];
  userNotes?: string;
  skipImageGeneration?: boolean;
}

/**
 * Get the URL for a session image (room or redesigned).
 *
 * Session images are private and the backend returns a SigV4 presigned URL.
 * A presigned URL MUST be used verbatim — reparsing or rewriting it (host,
 * path, query) breaks the signature. This function is therefore a passthrough:
 * a full URL is returned unchanged; only a bare object path (legacy responses)
 * is turned into a URL.

 */
function getSessionImageUrl(imagePath: string | null | undefined): string | null {
  if (!imagePath) return null;

  // Presigned / full URL — return verbatim, never rewrite (would break SigV4).
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // Legacy bare object path — fall back to the deprecated Django image route.
  return `${apiConfig.baseURL}/products/images/${imagePath}`;
}

/**
 * Normalize a backend image URL to use the frontend's API host.
 * Rewrites CDN_BASE_URL to match VITE_API_BASE_URL, preserving query params.
 */
export function normalizeImageUrl(url: string | null | undefined): string | null {
  return getSessionImageUrl(url);
}

function getImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

/**
 * Create a new redesign session
 *
 * Uploads the room photo and starts AI processing.
 *
 * @param roomImage - The room photo file
 * @param options - Optional parameters (room type, style, etc.)
 * @param onProgress - Optional callback for upload progress (0-100)
 * @returns Session ID and initial status
 *
 * @example
 * const result = await createRedesignSession(
 *   roomPhotoFile,
 *   { roomType: 'living_room', preferredStyle: 'modern' },
 *   (progress) => setUploadProgress(progress)
 * );
 *
 * if (result.success) {
 *   setSessionId(result.data.sessionId);
 * }
 */
export async function createRedesignSession(
  roomImage: File,
  options?: CreateRedesignSessionOptions,
  onProgress?: (progress: number) => void
): Promise<{
  success: boolean;
  data?: { sessionId: string; status: SessionStatus };
  creditRequired?: boolean;
  creditData?: {
    pendingRequestId: string;
    allowContinueWithoutImage: boolean;
    creditSummary: CreditSummary;
    existingCreditRequest?: ImageCreditRequestResponse | null;
  };
  error?: string;
}> {
  // Pre-flight auth check - ensure tokens exist before making API call
  const tokens = getStoredTokens();
  if (!tokens?.access) {
    console.error('[StudioService] No auth tokens available for createRedesignSession');
    return {
      success: false,
      error: siteText("لطفا ابتدا وارد حساب کاربری خود شوید."),
    };
  }

  // Convert HEIC to JPEG if needed (iPhone default format)
  const convertedImage = await convertHeicToJpeg(roomImage);

  // Validate file type after conversion
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validTypes.includes(convertedImage.type)) {
    return {
      success: false,
      error: siteText("فرمت تصویر پشتیبانی نمی‌شود. لطفا تصویر JPG، PNG یا WebP آپلود کنید."),
    };
  }

  // Max 10MB
  const maxSize = 10 * 1024 * 1024;
  if (convertedImage.size > maxSize) {
    return {
      success: false,
      error: siteText("حجم تصویر بیش از ۱۰ مگابایت است."),
    };
  }

  // Max 8000px per side — mirrors backend upload guard (SEC-3)
  const dimensions = await getImageDimensions(convertedImage);
  if (dimensions && (dimensions.width > 8000 || dimensions.height > 8000)) {
    return {
      success: false,
      error: siteText("ابعاد تصویر بیش از حد مجاز است (حداکثر ۸۰۰۰ پیکسل در هر بعد)."),
    };
  }

  // Build form data with optional parameters
  const additionalData: Record<string, string> = {};
  if (options?.roomType) additionalData['room_type'] = options.roomType;
  if (options?.preferredStyle) additionalData['preferred_style'] = options.preferredStyle;
  if (options?.preferredColors) additionalData['preferred_colors'] = JSON.stringify(options.preferredColors);
  if (options?.userNotes) additionalData['user_notes'] = options.userNotes;
  if (options?.skipImageGeneration) additionalData['skip_image_generation'] = 'true';

  const response = await apiUpload<CreateSessionResponse | CreditRequiredResponse>(
    '/recommendations/sessions/',
    convertedImage,  // Use converted image
    'room_image',
    additionalData,
    onProgress
  );

  if (response.success && response.data) {
    if ('status' in response.data && response.data.status === 'credit_required') {
      return {
        success: false,
        creditRequired: true,
        creditData: {
          pendingRequestId: response.data.pending_request_id,
          allowContinueWithoutImage: response.data.allow_continue_without_image,
          creditSummary: response.data.credit_summary,
          existingCreditRequest: response.data.existing_credit_request,
        },
        error: response.message || siteText("اعتبار تولید تصویر شما تمام شده است"),
      };
    }

    const createData = response.data as CreateSessionResponse;
    return {
      success: true,
      data: {
        sessionId: createData.session_id,
        status: createData.status,
      },
    };
  }

  // Handle common errors with Persian messages
  let errorMessage = response.error || siteText("خطا در ایجاد جلسه طراحی");

  if (response.statusCode === 429) {
    errorMessage = siteText("محدودیت تعداد درخواست. لطفا کمی صبر کنید و دوباره امتحان کنید.");
  }

  if (response.statusCode === 402) {
    errorMessage = siteText("اعتبار کافی برای پردازش وجود ندارد.");
  }

  return {
    success: false,
    error: errorMessage,
  };
}
