import { LoadingAnnouncement, LoadingStatus, Spinner, SpinnerRing } from "../../../../src/components/ui/loading";
import { Skeleton } from "../../../../src/components/ui/skeleton";
import { Page, Sample, Surface } from "./Chrome";

export default function BoardLoading() {
  return (
    <Page
      title="بارگذاری"
      description="نشانهٔ دیداری و اعلان دسترس‌پذیر بارگذاری دو وظیفهٔ جدا دارند. اسکلتون شکل تقریبی محتوای آماده‌نشده را نگه می‌دارد."
    >
      <div className="grid gap-5">
        <Surface title="محتوای در حال دریافت">
          <div className="grid grid-cols-2 gap-6">
            <Sample label="Skeleton · کارت محصول">
              <div className="w-full space-y-3">
                <Skeleton className="aspect-[4/3] w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </Sample>
            <Sample label="Skeleton · تصویر و متن">
              <div className="flex items-center gap-4">
                <Skeleton className="size-14 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </Sample>
          </div>
        </Surface>
        <Surface title="نشانه‌های بارگذاری">
          <div className="flex flex-wrap items-center gap-10">
            <Sample label="Spinner"><Spinner size={22} /></Sample>
            <Sample label="SpinnerRing"><SpinnerRing /></Sample>
            <Sample label="LoadingStatus">
              <LoadingStatus className="flex items-center gap-2">
                <Spinner size={16} />
                در حال ذخیرهٔ تغییرات…
              </LoadingStatus>
            </Sample>
          </div>
        </Surface>
        <Surface title="اعلان زندهٔ بارگذاری">
          <Sample label="LoadingAnnouncement · live region">
            <LoadingAnnouncement>در حال آماده‌سازی فضای شما</LoadingAnnouncement>
            <p className="text-sm text-content-secondary">متن اعلان پس از ثبت ناحیهٔ زندهٔ خالی ظاهر می‌شود.</p>
          </Sample>
        </Surface>
      </div>
    </Page>
  );
}
