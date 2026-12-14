import { DialogPreview } from "./Previews";
import { Note, Page } from "./Chrome";

export function BoardDialog() {
  return (
    <Page title="Dialog">
      <Note>برای تأیید و تصمیم‌های متمرکز. نمونه از کامپوننت مشترک پروژه و ترکیب واقعی header، title، description و content استفاده می‌کند.</Note>
      <DialogPreview />
    </Page>
  );
}
