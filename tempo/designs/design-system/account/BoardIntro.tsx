import { ResultCardPinnedAssetPreview } from "./AccountAssetPreviews";
import { Page, Sample, Section, Stat } from "./Chrome";

export function AccountIntro() {
  return (
    <Page
      title="حساب کاربری و احراز هویت"
      description="صفحه‌های حساب پشت ورود قرار دارند. این خانواده کارت نتیجهٔ واقعی گالری را با دادهٔ نمونه نشان می‌دهد و مرزهای پیش‌نمایش امن را ثبت می‌کند."
    >
      <Section title="نمونهٔ زنده از کارت گالری">
        <div className="grid items-start gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
          <Sample label="ResultCard · نمونهٔ محلی، بدون دادهٔ حساب">
            <ResultCardPinnedAssetPreview />
          </Sample>
          <div className="max-w-xl space-y-3 text-sm leading-7 text-content-secondary">
            <p>
              <code dir="ltr">ResultCard</code> خروجی ذخیره‌شده را در نسبت تصویر ۴ به ۵ نشان می‌دهد و وضعیت پین را روی تصویر می‌گذارد.
            </p>
            <p>
              صفحهٔ گالری مالک دریافت داده و رفتارهای پین، اشتراک‌گذاری و حذف است؛ این نمونه فقط callbackهای بی‌اثر دارد.
            </p>
          </div>
        </div>
      </Section>

      <Section title="دامنهٔ کشف‌شده">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat value="۷" label="محل استفاده از AuthModal" detail="Header، منو، مسیرهای محافظت‌شده و جریان‌های Try-On و Studio" />
          <Stat value="۱" label="کارت واقعی گالری" detail="ResultCard با دادهٔ متعلق به مسیر صفحه" />
          <Stat value="۲" label="مسیرهای placeholder" detail="سفارش‌ها و تنظیمات حساب هنوز صفحهٔ واقعی ندارند" />
        </div>
      </Section>

      <Section title="مرزهای خانواده">
        <p className="max-w-3xl text-sm leading-7 text-content-secondary">
          گالری و جزئیات آن از حساب کاربر بارگیری می‌شوند. ورود نیز به سرویس احراز هویت و پیکربندی Google متصل است. این بوم فقط قطعه‌های قابل‌نمایش با fixture محلی را اجرا می‌کند؛ استثناها و مسیرهای پیگیری در تابلوی آخر ثبت شده‌اند.
        </p>
      </Section>
    </Page>
  );
}
