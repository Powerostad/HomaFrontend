import { SimpleDialogPreview } from "./Previews";
import { Note, Page } from "./Chrome";

export function BoardSimpleDialog() {
  return (
    <Page title="SimpleDialog">
      <Note>پنجرهٔ محلی که در چند سطح Room Redesign و در TermsModal استفاده می‌شود. نمونهٔ بازشده از خود کامپوننت تولیدی می‌آید.</Note>
      <SimpleDialogPreview />
    </Page>
  );
}
