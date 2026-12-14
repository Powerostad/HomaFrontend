import { TermsModalPreview } from "./Previews";
import { Note, Page, Sample } from "./Chrome";

export function BoardTermsModal() {
  return (
    <Page title="TermsModal">
      <Note>پنجرهٔ شرایط استفاده در مسیر واقعی به SimpleDialog متصل است و متن را بر اساس زبان رابط ارائه می‌کند.</Note>
      <Sample title="متن شرایط و حریم خصوصی">
        <TermsModalPreview />
      </Sample>
    </Page>
  );
}
