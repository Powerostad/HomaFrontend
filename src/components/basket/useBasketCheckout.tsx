import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useBasket } from '@/context/AppProviders';
import type { CheckoutResult } from '@/types/basket';
import { AUTH_LOGIN_EVENT, AUTH_LOGOUT_EVENT, getAuthSessionId, type AuthSessionId } from '@/utils/apiClient';
import { CheckoutConfirmModal } from './CheckoutConfirmModal';
import { CheckoutReviewModal } from './CheckoutReviewModal';

type CheckoutScope = { itemIds?: string[]; shopId?: number };
type CheckoutFlow = { owner: AuthSessionId; scope: CheckoutScope } & (
  | { step: 'pending' }
  | { step: 'review' | 'links'; result: CheckoutResult; submitting?: true }
);

export function useBasketCheckout() {
  const { checkout, confirmCheckout, isMutating } = useBasket();
  const { t } = useTranslation();
  const [flow, setFlow] = useState<CheckoutFlow | null>(null);
  const current = useRef<CheckoutFlow | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const fallbackFocus = useRef<HTMLHeadingElement>(null);

  function restoreFocus(event: Event) {
    // Do not move focus back to the basket when the next dialog is opening.
    if (current.current) {
      event.preventDefault();
      return;
    }
    const target = opener.current;
    opener.current = null;
    if (!target) return;
    if (target.isConnected) target.focus();
    const fallback = fallbackFocus.current;
    if (document.activeElement !== target && fallback?.isConnected) fallback.focus();
    if (document.activeElement === target || document.activeElement === fallback) event.preventDefault();
  }

  const update = useCallback((next: CheckoutFlow | null) => {
    current.current = next;
    setFlow(next);
  }, []);

  useEffect(() => {
    const discardStaleFlow = () => {
      if (current.current && current.current.owner !== getAuthSessionId()) update(null);
    };
    window.addEventListener(AUTH_LOGIN_EVENT, discardStaleFlow);
    window.addEventListener(AUTH_LOGOUT_EVENT, discardStaleFlow);
    window.addEventListener('storage', discardStaleFlow);
    return () => {
      current.current = null;
      opener.current = null;
      window.removeEventListener(AUTH_LOGIN_EVENT, discardStaleFlow);
      window.removeEventListener(AUTH_LOGOUT_EVENT, discardStaleFlow);
      window.removeEventListener('storage', discardStaleFlow);
    };
  }, [update]);

  function isCurrent(candidate: CheckoutFlow) {
    return current.current === candidate && candidate.owner === getAuthSessionId();
  }

  async function request(owner: AuthSessionId, scope: CheckoutScope, review?: CheckoutResult) {
    // Keep focus trapped in review while the accepted quote is loading.
    const pending: CheckoutFlow = review
      ? { owner, scope, step: 'review', result: review, submitting: true }
      : { owner, scope, step: 'pending' };
    update(pending);
    try {
      const result = await checkout(scope.itemIds, scope.shopId, review !== undefined);
      if (!isCurrent(pending)) return;
      if (!result) return; // BasketContext handles API errors.
      if (result.requires_review) {
        update({ owner, scope, step: 'review', result });
        return;
      }
      const shops = result.shops
        .map(shop => ({ ...shop, items: shop.items.filter(line => line.click_event_id) }))
        .filter(shop => shop.items.length > 0);
      if (shops.length > 0) update({ owner, scope, step: 'links', result: { ...result, shops } });
    } catch {
      if (isCurrent(pending)) toast.error(t('errors.general', 'خطایی رخ داد'));
    } finally {
      if (current.current === pending) {
        if (pending.step === 'pending') opener.current = null;
        update(null);
      }
    }
  }

  function start(trigger: HTMLElement, { itemIds, shopId }: CheckoutScope = {}) {
    const owner = getAuthSessionId();
    if (itemIds?.length === 0 || isMutating || current.current?.owner === owner) return;
    opener.current = trigger;
    void request(owner, { itemIds: itemIds?.slice(), shopId });
  }

  async function confirmHandoff(candidate: CheckoutFlow) {
    if (!isCurrent(candidate) || isMutating || candidate.step !== 'links' || candidate.submitting ||
        candidate.scope.itemIds !== undefined || candidate.scope.shopId !== undefined) return;
    const pending: CheckoutFlow = { ...candidate, submitting: true };
    update(pending);
    try {
      await confirmCheckout();
    } catch {
      if (isCurrent(pending)) toast.error(t('errors.general', 'خطایی رخ داد'));
    } finally {
      if (current.current === pending) update(null);
    }
  }

  function cancel() {
    opener.current = null;
    update(null);
  }

  const active = flow && flow.owner === getAuthSessionId() ? flow : null;
  const busy = isMutating || active?.step === 'pending' || active?.submitting === true;
  const dismiss = () => {
    if (active && active.step !== 'pending' && !active.submitting && isCurrent(active)) update(null);
  };
  let dialogs = null;
  if (active?.step === 'review') {
    dialogs = (
      <CheckoutReviewModal
        open
        changes={active.result.changes}
        busy={busy}
        onClose={dismiss}
        onCloseAutoFocus={restoreFocus}
        onConfirm={() => {
          if (!busy && isCurrent(active)) void request(active.owner, active.scope, active.result);
        }}
      />
    );
  } else if (active?.step === 'links') {
    const wholeBasket = active.scope.itemIds === undefined && active.scope.shopId === undefined;
    dialogs = (
      <CheckoutConfirmModal
        result={active.result}
        isCurrent={() => !active.submitting && isCurrent(active)}
        onClose={dismiss}
        onCloseAutoFocus={restoreFocus}
        onConfirmHandoff={wholeBasket ? () => void confirmHandoff(active) : undefined}
        busy={busy}
      />
    );
  }

  return { start, cancel, busy, dialogs, fallbackFocus };
}
