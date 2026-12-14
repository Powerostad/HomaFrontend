import { SizeSelectionModalPreview } from "./Previews";
import { Note, Page, Sample } from "./Chrome";

export function BoardSizeSelectionModal() {
  return (
    <Page title="SizeSelectionModal">
      <Note>انتخاب سایز محصول پیش از ادامهٔ Try-On انجام می‌شود و نتیجه از طریق onSelect به مسیر بارگذاری برمی‌گردد.</Note>
      <Sample title="اندازه‌های موجود برای فرش دست‌بافت">
        <SizeSelectionModalPreview />
      </Sample>
    </Page>
  );
}
