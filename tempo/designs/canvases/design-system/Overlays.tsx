import { Button } from "../../../../src/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../../../../src/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "../../../../src/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../../../../src/components/ui/tooltip";
import { Gallery, Sample } from "./Chrome";

export function Overlays() {
  return (
    <Gallery title="پنجره‌ها و راهنمای زمینه‌ای" description="نمونه‌ها را باز کنید تا پنجرهٔ گفتگو، محتوای لنگرشده و راهنمای کوتاه را ببینید.">
      <div className="grid grid-cols-3 gap-4">
        <Sample label="Dialog">
          <Dialog>
            <DialogTrigger asChild><Button>مرور تغییرات</Button></DialogTrigger>
            <DialogContent dir="rtl">
              <DialogHeader>
                <DialogTitle>مرور تغییرات</DialogTitle>
                <DialogDescription>جزئیات انتخاب‌های خود را بررسی کنید.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </Sample>
        <Sample label="Popover">
          <Popover>
            <PopoverTrigger asChild><Button variant="outline">جزئیات</Button></PopoverTrigger>
            <PopoverContent dir="rtl">جزئیات این گزینه</PopoverContent>
          </Popover>
        </Sample>
        <Sample label="Tooltip">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild><Button variant="ghost">راهنما</Button></TooltipTrigger>
              <TooltipContent>راهنمای این بخش</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </Sample>
      </div>
    </Gallery>
  );
}
