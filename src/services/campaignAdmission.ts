import { BEDROOM_EDIT_CODE, BEDROOM_EDIT_PATH } from '@/analytics/campaignMeasurement';
import { apiGet } from '@/utils/apiClient';

export const campaignEndpoint = '/recommendations/chat/campaigns/' + BEDROOM_EDIT_CODE + '/';
export const campaignCheckout = '/studio?view=credits&plan=' + BEDROOM_EDIT_CODE;

export type CampaignOrder = {
  purchase_id: string;
  state: 'issuing' | 'pending' | 'uncertain' | 'paid' | 'refunded' | 'released';
  session_id: string | null;
};

export type CampaignOffer = {
  state: 'invited' | 'open' | 'paused' | 'full' | 'ended';
  capacity: number;
  remaining: number;
  can_buy: boolean;
  waitlist_available: boolean;
  admission_active?: boolean;
  invitation?: string;
  order?: CampaignOrder | null;
  price_irr: number;
  initial_designs: number;
  revisions: number;
  searches: number;
  revision_days: number;
  satisfaction_hours: number;
  system_warranty_days: number;
  access_months: number;
};

export const campaignStateCopy: Record<CampaignOffer['state'], string> = {
  invited: 'پذیرش این مرحله با دعوت انجام می‌شود.',
  open: 'دسترسی زودهنگام فعال است.',
  paused: 'پذیرش سفارش جدید موقتاً متوقف است.',
  full: 'ظرفیت این مرحله تکمیل شده است.',
  ended: 'دورهٔ دسترسی زودهنگام پایان یافته است.',
};

export const campaignRooms = [
  ['bedroom', 'اتاق خواب'], ['living_room', 'نشیمن'], ['kitchen', 'آشپزخانه'],
  ['dining_room', 'ناهارخوری'], ['workspace', 'فضای کار'], ['balcony', 'بالکن'], ['other', 'فضای دیگر'],
] as const;
export type CampaignRoom = typeof campaignRooms[number][0];
export function isCampaignRoom(value: string | null): value is CampaignRoom {
  return campaignRooms.some(([key]) => key === value);
}
export function waitlistLink(room: CampaignRoom) {
  return `${BEDROOM_EDIT_PATH}?room=${room}#bedroom-waitlist`;
}

export function loadCampaignOffer(signal: AbortSignal, signedIn = false) {
  return apiGet<CampaignOffer>(campaignEndpoint, undefined, { skipAuth: !signedIn, signal });
}

export function campaignOrderLink(order: CampaignOrder) {
  if (order.session_id) return '/studio/chat/' + order.session_id;
  if (order.state === 'paid') return '/studio?view=design&service_purchase=' + order.purchase_id;
  return '/studio?paymentGateway=zibal&creditPurchase=' + order.purchase_id;
}

export function campaignOrderLabel(order: CampaignOrder) {
  if (order.session_id) return 'ادامهٔ پروژه';
  if (order.state === 'paid') return 'ورود به استودیو';
  return 'پیگیری وضعیت پرداخت';
}
