import { PinOff, Share2, Trash2 } from "lucide-react";
import { ResultCardMenuOpenPreview } from "./AccountAssetPreviews";
import { Evidence, Page, Sample, Section } from "./Chrome";

export function AccountDesignSystemDebt() {
  return (
    <Page
      title="Design System Debt"
      description="تابلوهای دیگر وضعیت هدف را نشان می‌دهند. نمونهٔ پیشنهادی و placeholder دارای برچسب «reimplemented for display» صرفاً بازسازی نمایشی‌اند؛ این تابلو یک ناهماهنگی واقعی و مرزهای امن پیش‌نمایش را ثبت می‌کند و کد محصول را تغییر نمی‌دهد."
    >
      <Section title="سطح منوی ResultCard از رنگ‌های معنایی استفاده نمی‌کند">
        <p className="max-w-4xl text-sm leading-7 text-content-secondary">
          سطح منو مستقیماً <code dir="ltr">bg-white dark:bg-zinc-800</code> را انتخاب می‌کند. طرح فعلی با توکن‌های semantic قابل نگهداری‌تر می‌شود و رنگ متن نیز از توکن محتوایی مشترک پیروی می‌کند.
        </p>
        <Evidence>src/components/account/ResultCard.tsx:112–117</Evidence>
        <p className="text-sm leading-7 text-content-secondary">
          Fix · در یک تغییر جداگانه، سطح را به <code dir="ltr">bg-surface-elevated</code> و متن را به <code dir="ltr">text-content-primary</code> نگاشت کنید؛ رفتار منو و اقدام‌ها را نگه دارید.
        </p>
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <Sample label="Current · real ResultCard, local item, callbacks are inert">
            <ResultCardMenuOpenPreview />
          </Sample>
          <Sample label="Target proposal · reimplemented for display">
            <SemanticMenuProposal />
          </Sample>
        </div>
      </Section>

      <Section title="تنظیمات و سفارش‌ها هنوز صفحهٔ حساب نیستند">
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="space-y-3 rounded-md border border-feedback-error/30 bg-surface-default p-5">
            <p className="text-xs font-semibold text-feedback-error">Current · reimplemented for display</p>
            <p className="text-sm leading-7">صفحه سفارش‌ها (بزودی)<br />تنظیمات حساب (بزودی)</p>
            <Evidence>src/App.tsx:134–143</Evidence>
          </div>
          <div className="space-y-3 rounded-md border border-feedback-success/30 bg-surface-default p-5">
            <p className="text-xs font-semibold text-feedback-success">Next · define the account contract first</p>
            <h3 className="font-semibold">تعیین داده و رفتار پیش از طراحی صفحه</h3>
            <p className="text-sm leading-7 text-content-secondary">
              منبع پروفایل، فیلدهای قابل‌ویرایش و قرارداد ذخیره‌سازی در این مسیر وجود ندارند؛ صفحهٔ جدیدی از روی حدس ساخته نشده است.
            </p>
          </div>
        </div>
      </Section>

      <Section title="استثناهای امن برای پیش‌نمایش">
        <div className="grid gap-4 xl:grid-cols-2">
          <article className="space-y-3 rounded-md border border-feedback-warning/30 bg-surface-elevated p-5">
            <h3 className="font-semibold">AuthModal و GoogleSignIn در این بوم اجرا نمی‌شوند</h3>
            <p className="text-sm leading-7 text-content-secondary">
              AuthModal در حالت تلفن، GoogleSignIn را mount می‌کند. افکت اولیهٔ آن بلافاصله درخواست پیکربندی Google می‌فرستد و در صورت فعال بودن، SDK خارجی را بار می‌گیرد؛ prop امنی برای نمایش صرف ندارد. وارد کردن این ریشه‌ها می‌تواند درخواست زنده بسازد، بنابراین آن‌ها asset قابل‌درج نیستند.
            </p>
            <Evidence>src/components/AuthModal.tsx:1339–1345 · src/components/GoogleSignIn.tsx:72–83 · src/services/googleAuthService.ts:17–24</Evidence>
            <p className="text-xs leading-6 text-content-secondary">راه امن آینده: یک قرارداد پیش‌نمایش مستند که درخواست backend و SDK را حذف کند؛ تا آن زمان این استثنا را حفظ کنید.</p>
          </article>
          <article className="space-y-3 rounded-md border border-feedback-warning/30 bg-surface-elevated p-5">
            <h3 className="font-semibold">مسیر کامل گالری به دادهٔ خصوصی وابسته است</h3>
            <p className="text-sm leading-7 text-content-secondary">
              صفحهٔ فهرست در mount اطلاعات حساب را می‌خواند و جزئیات تصویر را جداگانه درخواست می‌کند. این بوم فقط ResultCard واقعی را با تصویر محلی و دادهٔ نمونه نشان می‌دهد؛ EmptyGallery همان asset موجود Feedback است.
            </p>
            <Evidence>src/pages/Account/GalleryPage.tsx:83–117 · src/pages/Account/GalleryDetailPage.tsx:100–123 · src/App.tsx:123–132</Evidence>
            <p className="text-sm leading-7 text-content-secondary">
              آرشیو گفتگو نیز به دادهٔ نشست حساب وابسته است. ChatSessionArchive در گالری حساب و پروژه‌های استودیو از listChatSessions برای دریافت نشست‌ها استفاده می‌کند.
            </p>
            <Evidence>src/pages/RoomRedesign/components/ChatSessionArchive.tsx · src/pages/Account/GalleryPage.tsx:222 · src/pages/Studio/ProjectsDashboard.tsx:15</Evidence>
          </article>
        </div>
      </Section>
    </Page>
  );
}

function SemanticMenuProposal() {
  return (
    <div lang="fa" dir="rtl" className="w-[280px] space-y-3">
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated p-1 shadow-lg">
        <button type="button" className="flex w-full items-center gap-3 rounded-xl p-3 text-right text-content-primary">
          <PinOff size={16} aria-hidden="true" />
          <span className="text-[13px] font-bold">حذف از پین</span>
        </button>
        <button type="button" className="flex w-full items-center gap-3 rounded-xl p-3 text-right text-content-primary">
          <Share2 size={16} aria-hidden="true" />
          <span className="text-[13px] font-bold">اشتراک‌گذاری</span>
        </button>
        <div className="mx-2 my-1 h-px bg-border-subtle" />
        <button type="button" className="flex w-full items-center gap-3 rounded-xl p-3 text-right text-destructive">
          <Trash2 size={16} aria-hidden="true" />
          <span className="text-[13px] font-bold">حذف طرح</span>
        </button>
      </div>
      <p className="text-xs leading-6 text-content-secondary">بازسازی‌شده برای نمایش · نمونهٔ پیشنهادی با bg-surface-elevated و text-content-primary</p>
    </div>
  );
}
