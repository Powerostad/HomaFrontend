import { SheetPreview } from "./Previews";
import { Note, Page } from "./Chrome";

export function BoardSheet() {
  return (
    <Page title="Sheet">
      <Note>پنل کناری متکی به Dialog primitive است و برای سبد یا ناوبری موبایل استفاده می‌شود. جهت فیزیکی لبه با side تعیین می‌شود.</Note>
      <SheetPreview />
    </Page>
  );
}
