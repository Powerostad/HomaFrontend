import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Button } from "../../../../src/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../../src/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../../../../src/components/ui/sheet";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "../../../../src/components/ui/drawer";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../src/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../../src/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../../src/components/ui/dropdown-menu";
import { OverlayDismissButton } from "../../../../src/components/ui/overlay";
import { ImageComparisonDialog } from "../../../../src/components/ui/image-comparison-dialog";
import {
  SimpleDialog,
  SimpleDialogContent,
  SimpleDialogDescription,
  SimpleDialogHeader,
  SimpleDialogTitle,
} from "../../../../src/components/SimpleDialog";
import { TermsModal } from "../../../../src/components/TermsModal";
import { SizeSelectionModal } from "../../../../src/components/SizeSelectionModal";

const previewI18n = createPublicI18n();

export function DialogPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأیید حذف محصول</DialogTitle>
            <DialogDescription>این اقدام از پیشنهادهای فعلی حذفش می‌کند.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-start gap-2"><Button variant="outline">انصراف</Button><Button variant="destructive">حذف محصول</Button></div>
        </DialogContent>
      </Dialog>
    </I18nextProvider>
  );
}

export function SheetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <Sheet defaultOpen>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>سبد خرید</SheetTitle>
            <SheetDescription>محصول‌های انتخاب‌شده برای فضا.</SheetDescription>
          </SheetHeader>
          <div className="mx-4 rounded-lg border border-border-subtle p-4 text-sm">فرش دست‌بافت · ۱۲٬۰۰۰٬۰۰۰ تومان</div>
        </SheetContent>
      </Sheet>
    </I18nextProvider>
  );
}

export function DrawerPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <Drawer open direction="bottom">
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>نکته‌های عکاسی</DrawerTitle>
            <DrawerDescription>برای نتیجهٔ بهتر، فضای اتاق را کامل ثبت کنید.</DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-6 text-sm">از نور طبیعی استفاده کنید و مسیر حرکت دوربین را باز نگه دارید.</div>
        </DrawerContent>
      </Drawer>
    </I18nextProvider>
  );
}

export function PopoverPreview() {
  return (
    <Popover defaultOpen>
      <PopoverTrigger asChild><Button variant="outline">جزئیات</Button></PopoverTrigger>
      <PopoverContent dir="rtl" align="start">مقدار انتخاب‌شده · کتان</PopoverContent>
    </Popover>
  );
}

export function TooltipPreview() {
  return (
    <Tooltip defaultOpen>
      <TooltipTrigger asChild><Button variant="outline">اطلاعات بیشتر</Button></TooltipTrigger>
      <TooltipContent dir="rtl">راهنمای کوتاه دربارهٔ این گزینه</TooltipContent>
    </Tooltip>
  );
}

export function DropdownMenuPreview() {
  return (
    <DropdownMenu defaultOpen dir="rtl">
      <DropdownMenuTrigger asChild><Button variant="outline">گزینه‌ها</Button></DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>عملیات</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>ویرایش مشخصات</DropdownMenuItem>
        <DropdownMenuItem variant="destructive">حذف از فهرست</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SimpleDialogPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <SimpleDialog open>
        <SimpleDialogContent>
          <SimpleDialogHeader>
            <SimpleDialogTitle className="text-lg font-semibold">تأیید اقدام</SimpleDialogTitle>
            <SimpleDialogDescription>جزئیات این پنجره در کال‌سایت تعریف می‌شود.</SimpleDialogDescription>
          </SimpleDialogHeader>
        </SimpleDialogContent>
      </SimpleDialog>
    </I18nextProvider>
  );
}

export function ImageComparisonPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <ImageComparisonDialog
        open
        onClose={() => {}}
        opener={{ current: null }}
        dir="rtl"
        title="مقایسهٔ طرح"
        closeLabel="بستن"
        renderResult={(className) => <img className={className} src="/images/hero/after.webp" alt="طرح پیشنهادی فضای نشیمن" />}
        comparison={{
          afterLabel: "طرح پیشنهادی",
          beforeLabel: "فضای اولیه",
          originalSelected: false,
          onSelectOriginal: () => {},
          renderOriginal: (className) => <img className={className} src="/images/hero/before.webp" alt="فضای اولیهٔ نشیمن" />,
        }}
      />
    </I18nextProvider>
  );
}

export function DismissButtonPreview() {
  return <I18nextProvider i18n={previewI18n}><OverlayDismissButton label="بستن پنجره" /></I18nextProvider>;
}

export function TermsModalPreview() {
  return <I18nextProvider i18n={previewI18n}><TermsModal open onClose={() => {}} /></I18nextProvider>;
}

export function SizeSelectionModalPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <SizeSelectionModal
        isOpen
        sizes={[{ code: "160x230", display: "۱۶۰ × ۲۳۰ سانتی‌متر" }, { code: "200x300", display: "۲۰۰ × ۳۰۰ سانتی‌متر" }]}
        productName="فرش دست‌بافت"
        onSelect={() => {}}
        onClose={() => {}}
      />
    </I18nextProvider>
  );
}

export function SimpleDialogDebtPreview() {
  const [open, setOpen] = useState(false);

  return (
    <I18nextProvider i18n={previewI18n}>
      <Button onClick={() => setOpen(true)}>بازکردن نمونه</Button>
      <SimpleDialog open={open} onOpenChange={setOpen}>
        <SimpleDialogContent>
          <SimpleDialogHeader>
            <SimpleDialogTitle className="text-lg font-semibold">پنجرهٔ ساده</SimpleDialogTitle>
            <SimpleDialogDescription>نمونهٔ واقعی از کامپوننت فعلی.</SimpleDialogDescription>
          </SimpleDialogHeader>
          <Button onClick={() => setOpen(false)}>بستن</Button>
        </SimpleDialogContent>
      </SimpleDialog>
    </I18nextProvider>
  );
}

export function SharedDialogDebtPreview() {
  const [open, setOpen] = useState(false);

  return (
    <I18nextProvider i18n={previewI18n}>
      <Dialog open={open} onOpenChange={setOpen}>
        <Button onClick={() => setOpen(true)}>بازکردن نمونه</Button>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>پنجرهٔ مشترک</DialogTitle>
            <DialogDescription>رفتار modal مشترک با مدیریت focus.</DialogDescription>
          </DialogHeader>
          <DialogClose asChild><Button variant="outline">بستن</Button></DialogClose>
        </DialogContent>
      </Dialog>
    </I18nextProvider>
  );
}
