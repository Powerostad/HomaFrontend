import { Plus } from "lucide-react";
import { SimpleButton } from "../../../../src/components/SimpleButton";
import { Button } from "../../../../src/components/ui/button";
import { Gallery, Sample } from "./Chrome";

export function Actions() {
  return (
    <Gallery title="دکمه‌ها" description="دکمهٔ مشترک هما برای اقدام‌های اصلی، فرعی و حذف.">
      <div className="grid grid-cols-3 gap-x-4 gap-y-5">
        <Sample label="Button / legacy SimpleButton">
          <div className="flex items-center gap-2"><Button>ادامه</Button><SimpleButton>ادامه</SimpleButton></div>
        </Sample>
        <Sample label="outline"><Button variant="outline">انصراف</Button></Sample>
        <Sample label="secondary"><Button variant="secondary">گزینه‌های بیشتر</Button></Sample>
        <Sample label="ghost"><Button variant="ghost">بازگشت</Button></Sample>
        <Sample label="link"><Button variant="link" asChild><a href="#HomaOverviewActions">جزئیات</a></Button></Sample>
        <Sample label="destructive"><Button variant="destructive">حذف</Button></Sample>
        <Sample label="disabled"><Button disabled>ادامه</Button></Sample>
        <Sample label="sm / lg"><div className="flex items-center gap-2"><Button size="sm">ادامه</Button><Button size="lg">ادامه</Button></div></Sample>
        <Sample label="icon"><Button size="icon" aria-label="افزودن"><Plus aria-hidden /></Button></Sample>
      </div>
    </Gallery>
  );
}
