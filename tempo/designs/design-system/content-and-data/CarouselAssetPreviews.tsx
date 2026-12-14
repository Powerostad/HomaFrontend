import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../../src/components/ui/carousel";

export function ComparisonCarouselPreview() {
  return (
    <Carousel className="w-full max-w-[540px]">
      <CarouselContent>
        <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-6"><span className="text-xs text-content-secondary">برنامهٔ بازطراحی</span><h3 className="mt-3 text-lg font-semibold">اندازه‌گیری</h3><p className="mt-2 text-sm text-content-secondary">ابعاد اتاق را ثبت کنید.</p></div></CarouselItem>
        <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-6"><span className="text-xs text-content-secondary">برنامهٔ بازطراحی</span><h3 className="mt-3 text-lg font-semibold">انتخاب رنگ</h3><p className="mt-2 text-sm text-content-secondary">نمونه‌ها را کنار نور طبیعی ببینید.</p></div></CarouselItem>
        <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-6"><span className="text-xs text-content-secondary">برنامهٔ بازطراحی</span><h3 className="mt-3 text-lg font-semibold">چیدمان</h3><p className="mt-2 text-sm text-content-secondary">مسیر رفت‌وآمد را باز نگه دارید.</p></div></CarouselItem>
      </CarouselContent>
      <CarouselPrevious aria-label="اسلاید قبلی" />
      <CarouselNext aria-label="اسلاید بعدی" />
    </Carousel>
  );
}

export function VerticalCarouselPreview() {
  return (
    <Carousel orientation="vertical" className="w-full max-w-[540px] py-12">
      <CarouselContent className="h-36">
        <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-5 text-sm">مرحلهٔ اول · اندازه‌گیری</div></CarouselItem>
        <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-5 text-sm">مرحلهٔ دوم · انتخاب رنگ</div></CarouselItem>
        <CarouselItem><div className="rounded-lg border border-border-subtle bg-surface-muted p-5 text-sm">مرحلهٔ سوم · چیدمان</div></CarouselItem>
      </CarouselContent>
      <CarouselPrevious aria-label="مرحلهٔ قبلی" />
      <CarouselNext aria-label="مرحلهٔ بعدی" />
    </Carousel>
  );
}
