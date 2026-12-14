import {
  AspectRatio,
} from "../../../../src/components/ui/aspect-ratio";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../../src/components/ui/carousel";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "../../../../src/components/ui/resizable";
import { ScrollArea } from "../../../../src/components/ui/scroll-area";
import { Separator } from "../../../../src/components/ui/separator";
import { Page, Sample, Surface } from "./Chrome";

const comparisonItems = [
  { title: "اندازه‌گیری", detail: "ابعاد اتاق را ثبت کنید." },
  { title: "انتخاب رنگ", detail: "نمونه‌ها را کنار نور طبیعی ببینید." },
  { title: "چیدمان", detail: "مسیر رفت‌وآمد را باز نگه دارید." },
];

export function AspectRatioLandscapePreview() {
  return (
    <AspectRatio ratio={16 / 9} className="w-full max-w-[560px] overflow-hidden rounded-md bg-surface-muted">
      <img src="/images/home-hero/living-before.webp" alt="اتاق نشیمن پیش از بازطراحی" className="size-full object-cover" />
    </AspectRatio>
  );
}

export function SpatialLayoutBoard() {
  return (
    <Page
      title="چیدمان و حرکت در محتوا"
      description="قاب رسانه، اسکرول داخلی، پنل‌های قابل تغییر اندازه و جداکننده‌ها، اندازه و حرکت محلی محتوا را تعریف می‌کنند. Carousel جابه‌جایی اسلاید را به‌عنوان یک تعامل محتوایی نشان می‌دهد."
    >
      <div className="grid gap-5 xl:grid-cols-2">
        <Surface title="نسبت ثابت و اسلایدها">
          <div className="grid gap-6">
            <Sample label="AspectRatio · 16 / 9">
              <AspectRatioLandscapePreview />
            </Sample>
            <Sample label="AspectRatio · 1 / 1">
              <AspectRatio ratio={1} className="w-48 overflow-hidden rounded-md bg-surface-muted">
                <img src="/images/studio/example-good.webp" alt="نمونهٔ فضای آماده‌شده" className="size-full object-cover" />
              </AspectRatio>
            </Sample>
            <Sample label="Carousel · horizontal">
              <div className="w-full px-12">
                <Carousel className="w-full max-w-[540px]">
                  <CarouselContent>
                    {comparisonItems.map((item) => (
                      <CarouselItem key={item.title}>
                        <div className="rounded-lg border border-border-subtle bg-surface-muted p-6">
                          <span className="text-xs text-content-secondary">برنامهٔ بازطراحی</span>
                          <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                          <p className="mt-2 text-sm text-content-secondary">{item.detail}</p>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious aria-label="اسلاید قبلی" />
                  <CarouselNext aria-label="اسلاید بعدی" />
                </Carousel>
              </div>
            </Sample>
            <Sample label="Carousel · vertical">
              <div className="w-full px-12 py-12">
                <Carousel orientation="vertical" className="w-full max-w-[540px]">
                  <CarouselContent className="h-36">
                    <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-5 text-sm">مرحلهٔ اول · اندازه‌گیری</div></CarouselItem>
                    <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-5 text-sm">مرحلهٔ دوم · انتخاب رنگ</div></CarouselItem>
                    <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-5 text-sm">مرحلهٔ سوم · چیدمان</div></CarouselItem>
                  </CarouselContent>
                  <CarouselPrevious aria-label="مرحلهٔ قبلی" />
                  <CarouselNext aria-label="مرحلهٔ بعدی" />
                </Carousel>
              </div>
            </Sample>
          </div>
        </Surface>

        <Surface title="اسکرول و تقسیم فضا">
          <div className="grid gap-6">
            <Sample label="ScrollArea · vertical viewport">
              <ScrollArea className="h-56 w-full max-w-[560px] rounded-md border border-border-subtle">
                <div className="space-y-3 p-4">
                  {comparisonItems.concat(comparisonItems, comparisonItems).map((item, index) => (
                    <div key={`${item.title}-${index}`} className="flex items-center justify-between gap-4 text-sm">
                      <span>{item.title}</span><span className="text-xs text-content-secondary">مرحلهٔ {index + 1}</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Sample>
            <Sample label="ResizablePanelGroup · horizontal">
              <ResizablePanelGroup direction="horizontal" className="h-52 w-full max-w-[560px] overflow-hidden rounded-md border border-border-subtle">
                <ResizablePanel className="bg-surface-muted p-4">
                  <strong className="text-sm">خلاصه</strong>
                  <p className="mt-2 text-xs leading-6 text-content-secondary">فضای پنل را با کشیدن جداکننده تغییر دهید.</p>
                </ResizablePanel>
                <ResizableHandle withHandle aria-label="تغییر اندازهٔ پنل‌ها" />
                <ResizablePanel className="p-4">
                  <strong className="text-sm">جزئیات</strong>
                  <p className="mt-2 text-xs leading-6 text-content-secondary">جداکننده را بکشید تا فضای دو پنل تغییر کند.</p>
                </ResizablePanel>
              </ResizablePanelGroup>
            </Sample>
            <Sample label="Separator · horizontal / vertical">
              <div className="flex w-full items-center gap-5 text-sm">
                <span>جزئیات</span><Separator className="h-5" orientation="vertical" /><span>راهنما</span>
              </div>
              <Separator />
            </Sample>
          </div>
        </Surface>
      </div>
    </Page>
  );
}

export default SpatialLayoutBoard;
