import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../../../../src/components/ui/alert";
import { LoadingStatus, Spinner } from "../../../../src/components/ui/loading";
import { Progress } from "../../../../src/components/ui/progress";
import { Skeleton } from "../../../../src/components/ui/skeleton";
import { Gallery, Sample } from "./Chrome";

export function Feedback() {
  return (
    <Gallery title="بازخورد و بارگذاری" description="وضعیت انتظار، پیشرفت اندازه‌گیری‌شده و پیام خطا را نزدیک به کار جاری نشان دهید.">
      <div className="space-y-5">
        <Alert variant="destructive">
          <AlertCircle aria-hidden />
          <AlertTitle>بارگذاری انجام نشد</AlertTitle>
          <AlertDescription>دوباره تلاش کنید.</AlertDescription>
        </Alert>
        <div className="grid grid-cols-2 gap-6">
          <Sample label="LoadingStatus">
            <LoadingStatus className="flex items-center gap-2 text-sm"><Spinner size={16} /> در حال بارگذاری</LoadingStatus>
          </Sample>
          <Sample label="Progress / Skeleton">
            <Progress value={50} aria-label="پیشرفت بارگذاری" />
            <Skeleton className="h-4 w-24" />
          </Sample>
        </div>
      </div>
    </Gallery>
  );
}
