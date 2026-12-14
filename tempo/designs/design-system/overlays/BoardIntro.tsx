import { Button } from "../../../../src/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../../../../src/components/ui/dialog";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Note, Page, Sample } from "./Chrome";

const previewI18n = createPublicI18n();

export function BoardOverlayIntro() {
  return (
    <Page title="لایه‌های روی رابط">
      <Note>پنجره‌ها و منوهای موقت کمک می‌کنند کاربر اطلاعات یا اقدام‌های ثانویه را بدون ترک سطح فعلی ببیند. همهٔ نمونه‌ها در این canvas از کامپوننت‌های واقعی پروژه ساخته شده‌اند.</Note>
      <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
        <Sample title="Dialog · تصمیم یا تأیید">
          <I18nextProvider i18n={previewI18n}>
            <Dialog>
              <DialogTrigger asChild><Button>نمایش تأیید</Button></DialogTrigger>
              <DialogContent>
                <DialogTitle>حذف محصول</DialogTitle>
                <DialogDescription>محصول از پیشنهادهای فعلی حذف شود؟</DialogDescription>
              </DialogContent>
            </Dialog>
          </I18nextProvider>
        </Sample>
        <Sample title="انتخاب الگو">
          <p className="text-sm leading-6 text-content-secondary">Dialog برای تصمیم متمرکز، Sheet برای پنل کناری و Drawer برای پنل کشویی به‌کار می‌روند.</p>
        </Sample>
      </div>
    </Page>
  );
}
