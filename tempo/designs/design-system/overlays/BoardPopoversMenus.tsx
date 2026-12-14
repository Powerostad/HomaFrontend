import { DropdownMenuPreview, PopoverPreview, TooltipPreview } from "./Previews";
import { Note, Page, Sample } from "./Chrome";

export function BoardPopoversMenus() {
  return (
    <Page title="Popover، tooltip و menu">
      <Note>Popover اطلاعات کوتاه در محل کنترل می‌دهد. Tooltip راهنمای مختصر است. Dropdown menu اقدام‌های ثانویه را گروه‌بندی می‌کند.</Note>
      <div className="grid gap-5 md:grid-cols-3">
        <Sample title="Popover"><PopoverPreview /></Sample>
        <Sample title="Tooltip"><TooltipPreview /></Sample>
        <Sample title="DropdownMenu"><DropdownMenuPreview /></Sample>
      </div>
    </Page>
  );
}
