import { I18nextProvider } from "react-i18next";
import { CheckoutConfirmModal } from "../../../../src/components/basket/CheckoutConfirmModal";
import { CheckoutReviewModal } from "../../../../src/components/basket/CheckoutReviewModal";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { checkoutResult, reviewResult } from "./fixtures";
import { Note, Page, Panel, Sample } from "./Chrome";

const previewI18n = createPublicI18n();

export function BoardCheckoutReview() {
  return (
    <Page
      title="بازبینی تغییرات"
      description="CheckoutReviewModal از fixture قیمت تغییرکردهٔ BasketCheckout.test.tsx استفاده می‌کند. callbackها محلی‌اند و درخواست checkout اجرا نمی‌شود."
    >
      <I18nextProvider i18n={previewI18n}>
        <Panel>
          <Sample title="CheckoutReviewModal · تغییر قیمت">
            <CheckoutReviewModal
              changes={reviewResult.changes}
              open
              onClose={() => {}}
              onCloseAutoFocus={() => {}}
              onConfirm={() => {}}
            />
          </Sample>
        </Panel>
      </I18nextProvider>
    </Page>
  );
}

export function BoardCheckoutConfirm() {
  return (
    <Page
      title="پیوند فروشگاه‌ها"
      description="CheckoutConfirmModal پس از آماده‌شدن پیوندها نمایش داده می‌شود. از fixture موجود در BasketCheckout.test.tsx استفاده می‌شود و هیچ checkout یا خریدی اجرا نمی‌شود."
    >
      <I18nextProvider i18n={previewI18n}>
        <Panel>
          <Sample title="CheckoutConfirmModal · پیوندها">
            <CheckoutConfirmModal
              result={checkoutResult}
              isCurrent={() => false}
              busy={false}
              onClose={() => {}}
              onCloseAutoFocus={() => {}}
            />
          </Sample>
          <Note>isCurrent=false جلوی باز شدن لینک‌های tracking را حتی در صورت کلیک می‌گیرد؛ دکمهٔ «رفتن به فروشگاه‌ها» نیز inert می‌ماند.</Note>
        </Panel>
      </I18nextProvider>
    </Page>
  );
}
