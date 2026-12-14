import { DrawerPreview } from "./Previews";
import { Note, Page } from "./Chrome";

export function BoardDrawer() {
  return (
    <Page title="Drawer">
      <Note>پنل Vaul با کشیدن انگشت بسته می‌شود و جهت بازشدن top، right، bottom یا left است. این نمونه از جهت bottom واقعی استفاده می‌کند.</Note>
      <DrawerPreview />
    </Page>
  );
}
