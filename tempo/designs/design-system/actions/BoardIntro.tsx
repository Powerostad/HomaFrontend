import { Button } from "../../../../src/components/ui/button";
import { SimpleButton } from "../../../../src/components/SimpleButton";
import { Gallery, Panel, Sample } from "./Chrome";

export function ActionsIntro() {
  return (
    <Gallery
      title="اقدام‌ها"
      description="دکمه‌های واقعی Homa برای اجرای اقدام‌ها. Button کنترل مشترک رابط است و SimpleButton تنها در نمای راهنمای رنگ برند فراخوانی شده."
    >
      <Panel>
        <Sample label="Button · default">
          <Button type="button">ادامه</Button>
          <Button type="button" variant="outline">انصراف</Button>
          <Button type="button" variant="destructive">حذف</Button>
        </Sample>
        <Sample label="SimpleButton · default">
          <SimpleButton type="button">ادامه</SimpleButton>
          <SimpleButton type="button" variant="ghost" size="sm">بستن</SimpleButton>
        </Sample>
      </Panel>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border-subtle bg-surface-default p-5">
          <p className="text-xs text-content-secondary">Button</p>
          <p className="mt-2 text-2xl font-semibold">۶ حالت · ۴ اندازه</p>
          <p dir="ltr" className="mt-1 text-xs text-content-secondary">src/components/ui/button.tsx</p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-surface-default p-5">
          <p className="text-xs text-content-secondary">SimpleButton</p>
          <p className="mt-2 text-2xl font-semibold">۶ حالت · ۴ اندازه</p>
          <p dir="ltr" className="mt-1 text-xs text-content-secondary">src/components/SimpleButton.tsx</p>
        </div>
      </div>
    </Gallery>
  );
}
