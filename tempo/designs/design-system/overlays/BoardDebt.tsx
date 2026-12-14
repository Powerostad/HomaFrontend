import { Popover, PopoverContent, PopoverTrigger } from "../../../../src/components/ui/popover";
import { Button } from "../../../../src/components/ui/button";
import { SharedDialogDebtPreview, SimpleDialogDebtPreview } from "./Previews";
import { Page, Note, Sample } from "./Chrome";

export function BoardDesignSystemDebt() {
  return (
    <Page title="Design System Debt">
      <Note>این storyboard فرصت‌های بهبود را با شواهد و پیشنهاد ثبت می‌کند. نمونه‌ها از کامپوننت‌های واقعی می‌آیند؛ تغییر تولیدی در این pass انجام نشده است.</Note>
      <Sample title="SimpleDialog مسیر مستقل modal دارد">
        <p className="text-sm leading-7 text-content-secondary">
          src/components/SimpleDialog.tsx:10-42 modal را با div ثابت در z-50 می‌سازد و focus، Escape و نقش dialog را مدیریت نمی‌کند.
          src/components/ui/dialog.tsx:3, 10-15 این مسئولیت‌ها را به Radix سپرده است.
          SimpleDialog در src/pages/RoomRedesign/components/workspace.tsx:150 و 177 استفاده می‌شود.
        </p>
        <p className="text-sm leading-7 text-content-secondary">Fix · مصرف‌کننده‌های نیازمند رفتار modal را به Dialog مشترک منتقل کنید و محتوای دیداریشان را حفظ کنید.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-red-300 bg-surface-default p-4">
            <div className="mb-3 text-xs text-content-secondary">قبل · SimpleDialog واقعی</div>
            <SimpleDialogDebtPreview />
          </div>
          <div className="rounded-lg border border-emerald-300 bg-surface-default p-4">
            <div className="mb-3 text-xs text-content-secondary">بعد · Dialog مشترک واقعی</div>
            <SharedDialogDebtPreview />
          </div>
        </div>
      </Sample>
      <Sample title="Popover layering در برابر token">
        <p className="text-sm leading-7 text-content-secondary">
          src/components/ui/popover.tsx:33، dropdown-menu.tsx:45 و tooltip.tsx:53 از z-50 استفاده می‌کنند.
          src/styles/tokens.css:90-92 تعریف modal و popover را در سطح 500 و 600 نگه می‌دارد.
        </p>
        <p className="text-sm leading-7 text-content-secondary">Fix · با نمونه‌های modal تودرتو بررسی کنید که سطح z-50 کافی است; اگر نباشد، به utility z-popover متصلش کنید.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-amber-300 bg-surface-default p-4"><div className="mb-3 text-xs text-content-secondary">فعلی · z-50</div><Popover defaultOpen><PopoverTrigger asChild><Button variant="outline">لایهٔ فعلی</Button></PopoverTrigger><PopoverContent dir="rtl" align="start" className="z-50 w-48">نمونهٔ واقعی · 50</PopoverContent></Popover></div>
          <div className="rounded-lg border border-emerald-300 bg-surface-default p-4"><div className="mb-3 text-xs text-content-secondary">پیشنهاد · z-popover</div><Popover defaultOpen><PopoverTrigger asChild><Button variant="outline">لایهٔ پیشنهادی</Button></PopoverTrigger><PopoverContent dir="rtl" align="start" className="z-popover w-48">نمونهٔ واقعی · token popover</PopoverContent></Popover></div>
        </div>
      </Sample>
    </Page>
  );
}
