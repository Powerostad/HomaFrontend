import { Progress } from "../../../../src/components/ui/progress";
import { Page, Sample, Surface } from "./Chrome";

export default function BoardProgress() {
  return (
    <Page
      title="نوار پیشرفت"
      description="مقدار اندازه‌گیری‌شده نسبت به بیشینهٔ خودش نمایش داده می‌شود. وقتی اندازهٔ کار مشخص نیست، مقدار را حذف می‌کنیم تا نشانگر حالت نامعین را نشان دهد."
    >
      <div className="grid gap-5">
        <Surface title="مقادیر معلوم">
          <div className="grid gap-6">
            <Sample label="0 / 100 · شروع">
              <Progress value={0} aria-label="پیشرفت بارگذاری فایل" />
            </Sample>
            <Sample label="45 / 100 · نمونهٔ کاتالوگ">
              <Progress value={45} aria-label="پیشرفت بارگذاری فایل" />
            </Sample>
            <Sample label="6 / 8 · مقدار با maximum سفارشی">
              <Progress value={6} max={8} aria-label="پیشرفت ساخت تصویر" />
            </Sample>
          </div>
        </Surface>
        <Surface title="مقدار نامعلوم">
          <Sample label="null · indeterminate">
            <Progress value={null} aria-label="پیشرفت ساخت تصویر" />
          </Sample>
          <p className="text-sm leading-6 text-content-secondary">برای این حالت رابط مقدار درصد را اعلام نمی‌کند.</p>
        </Surface>
      </div>
    </Page>
  );
}
