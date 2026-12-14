import { ImageComparisonPreview } from "./Previews";
import { Note, Page } from "./Chrome";

export function BoardImageComparison() {
  return (
    <Page title="مقایسهٔ تمام‌صفحه">
      <Note>نمایش تصویر قبل و بعد در Dialog تمام‌صفحه، با انتخاب وضعیت، تصویر واقعی نمونه‌های عمومی و بازگشت focus به دکمهٔ بازکننده.</Note>
      <ImageComparisonPreview />
    </Page>
  );
}
