import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Button } from "../../../../src/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../../../../src/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../../../../src/components/ui/sheet";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "../../../../src/components/ui/drawer";
import { Note, Page, Sample } from "./Chrome";

const previewI18n = createPublicI18n();

export function BoardDialogsSheets() {
  return (
    <Page title="انتخاب الگوی overlay">
      <Note>برای تأییدهای کوتاه از Dialog استفاده کنید. Sheet محتوای جانبی را نشان می‌دهد. Drawer برای جریان کشویی، به‌خصوص در موبایل، مناسب است.</Note>
      <div className="grid gap-4 sm:grid-cols-3">
        <Sample title="Dialog · modal"><I18nextProvider i18n={previewI18n}><Dialog><DialogTrigger asChild><Button>نمایش</Button></DialogTrigger><DialogContent><DialogTitle>تأیید اقدام</DialogTitle><p className="text-sm text-content-secondary">متن تأیید در اینجا قرار می‌گیرد.</p></DialogContent></Dialog></I18nextProvider></Sample>
        <Sample title="Sheet · پنل کناری"><I18nextProvider i18n={previewI18n}><Sheet><SheetTrigger asChild><Button variant="outline">نمایش سبد</Button></SheetTrigger><SheetContent side="right"><SheetTitle>سبد خرید</SheetTitle></SheetContent></Sheet></I18nextProvider></Sample>
        <Sample title="Drawer · پنل کشویی"><I18nextProvider i18n={previewI18n}><Drawer direction="bottom"><DrawerTrigger asChild><Button variant="outline">راهنما</Button></DrawerTrigger><DrawerContent><DrawerTitle className="p-4">نکته‌های عکاسی</DrawerTitle></DrawerContent></Drawer></I18nextProvider></Sample>
      </div>
    </Page>
  );
}
