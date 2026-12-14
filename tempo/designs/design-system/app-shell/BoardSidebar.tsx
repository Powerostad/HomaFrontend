import { Home, Image, Settings } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "../../../../src/components/ui/sidebar";

function GenericSidebarExample({ open }: { open: boolean }) {
  return (
    <SidebarProvider defaultOpen={open}>
      <div className="flex min-h-[640px] w-full overflow-hidden rounded-2xl border border-border-subtle bg-surface-page text-content-primary" dir="rtl">
        <Sidebar side="right" collapsible="icon" variant="sidebar">
          <SidebarHeader className="px-4 py-5">
            <span className="text-sm font-semibold">Sidebar primitive</span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>نمونهٔ API</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem><SidebarMenuButton isActive tooltip="خانه"><Home /><span>خانه</span></SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton tooltip="گالری"><Image /><span>گالری</span></SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton tooltip="تنظیمات"><Settings /><span>تنظیمات</span></SidebarMenuButton></SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="p-4 text-xs text-sidebar-foreground/70">بدون callsite تولیدی</SidebarFooter>
        </Sidebar>
        <SidebarInset className="min-h-[640px] bg-surface-page">
          <header className="flex h-14 items-center gap-3 border-b border-border-subtle px-5">
            <SidebarTrigger aria-label="تغییر وضعیت نوار کناری" />
            <span className="text-sm font-medium">ناحیهٔ محتوا</span>
          </header>
          <main className="p-6">
            <h2 className="text-xl font-semibold">حالت {open ? "باز" : "فشرده"}</h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-content-secondary">کامپوننت‌های sidebar واقعی نمایش داده شده‌اند. این فقط نمونهٔ خود primitive است؛ برنامهٔ HOMA در حال حاضر از UnifiedMenu برای منوی SPA استفاده می‌کند.</p>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export function SidebarExpanded() {
  return <GenericSidebarExample open />;
}

export function SidebarCollapsed() {
  return <GenericSidebarExample open={false} />;
}
