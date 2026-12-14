import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../../../../src/components/ui/alert";
import { Progress } from "../../../../src/components/ui/progress";
import { Skeleton } from "../../../../src/components/ui/skeleton";
import { LoadingStatus, Spinner } from "../../../../src/components/ui/loading";
import { Page, Sample, Surface } from "./Chrome";

export default function BoardIntro() {
  return (
    <Page
      title="بازخورد و وضعیت"
      description="اجزای بازخورد وضعیت کار، خطا و پیشرفت را برای رابط هما نمایش می‌دهند. اعلان بارگذاری، نشانهٔ چرخان، نوار پیشرفت و حالت خالی هر کدام اطلاعات متفاوتی به کاربر می‌دهند."
    >
      <div className="grid gap-5">
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border-subtle bg-surface-default p-4"><strong className="block text-2xl">۱۲</strong><span className="text-xs text-content-secondary">ریشهٔ ثبت‌شده در کتابخانه</span></div>
          <div className="rounded-lg border border-border-subtle bg-surface-default p-4"><strong className="block text-2xl">۳</strong><span className="text-xs text-content-secondary">لایهٔ وضعیت</span></div>
          <div className="rounded-lg border border-border-subtle bg-surface-default p-4"><strong className="block text-2xl">۲</strong><span className="text-xs text-content-secondary">جریان تمام‌صفحه</span></div>
          <div className="rounded-lg border border-border-subtle bg-surface-default p-4"><strong className="block text-2xl">۱</strong><span className="text-xs text-content-secondary">مرز پیش‌نمایش امن</span></div>
        </div>
        <Surface title="نیت طراحی">
          <p className="text-sm leading-7 text-content-secondary">در این پروژه بارگذاری سه حالت دارد: شکل محتوای آینده با Skeleton، وضعیت شنیداری با LoadingStatus یا LoadingAnnouncement، و نشان دیداری با Spinner. پیشرفت معلوم فقط وقتی دادهٔ واقعی هست نمایش داده می‌شود. خطای موضعی از Alert استفاده می‌کند؛ جایگزین‌کردن ناحیهٔ محتوا با StatePanel به عهدهٔ صفحه است.</p>
          <p className="text-sm leading-7 text-content-secondary">Toaster محل جهانی اعلان‌های کوتاه برنامه است؛ وضعیت پایدار و خطاهای مربوط به یک بخش کنار همان بخش می‌مانند. کامپوزیت‌های HomaLoader و ProgressScreen در قاب‌های جداگانه دیده می‌شوند.</p>
        </Surface>
        <Surface title="خطای یک اقدام">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>ذخیره انجام نشد</AlertTitle>
            <AlertDescription>اتصال را بررسی کنید و دوباره تلاش کنید.</AlertDescription>
          </Alert>
        </Surface>
        <div className="grid gap-5 md:grid-cols-2">
          <Surface title="محتوا در حال آماده‌شدن">
            <Sample label="Skeleton">
              <div className="flex w-full items-center gap-3">
                <Skeleton className="size-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            </Sample>
          </Surface>
          <Surface title="در حال بارگذاری">
            <Sample label="LoadingStatus + Spinner">
              <LoadingStatus className="flex items-center gap-3">
                <Spinner size={18} />
                در حال دریافت محصولات…
              </LoadingStatus>
            </Sample>
          </Surface>
        </div>
        <Surface title="پیشرفت معلوم">
          <Sample label="Progress · 45 / 100">
            <div className="w-full space-y-2">
              <Progress value={45} aria-label="پیشرفت بارگذاری" />
              <span className="text-xs text-content-secondary">۴۵٪ بارگذاری فایل</span>
            </div>
          </Sample>
        </Surface>
      </div>
    </Page>
  );
}
