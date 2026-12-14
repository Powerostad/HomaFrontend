import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../src/components/ui/tabs";
import { Gallery, Panel, Sample } from "./Chrome";

export function TabsStatesExample() {
  return (
    <Tabs dir="rtl" defaultValue="home" className="w-full max-w-xl">
      <TabsList aria-label="صفحه‌های نمونه">
        <TabsTrigger value="home">خانه</TabsTrigger>
        <TabsTrigger value="explore">کاوش</TabsTrigger>
        <TabsTrigger value="upload" disabled>آپلود تصویر فضا · غیرفعال</TabsTrigger>
      </TabsList>
      <TabsContent value="home" className="pt-4">
        <Panel><h2 className="text-base font-semibold">پنل فعال</h2></Panel>
      </TabsContent>
      <TabsContent value="explore" className="pt-4">
        <Panel><h2 className="text-base font-semibold">پنل کاوش</h2></Panel>
      </TabsContent>
      <TabsContent value="upload" className="pt-4">
        <Panel><h2 className="text-base font-semibold">پنل آپلود</h2></Panel>
      </TabsContent>
    </Tabs>
  );
}

export function TabsVerticalExample() {
  return (
    <Tabs dir="rtl" orientation="vertical" defaultValue="home" className="w-full max-w-xl">
      <TabsList aria-label="صفحه‌های عمودی">
        <TabsTrigger value="home">خانه</TabsTrigger>
        <TabsTrigger value="explore">کاوش</TabsTrigger>
      </TabsList>
      <TabsContent value="home" className="pt-4">
        <Panel><h2 className="text-base font-semibold">پنل فعال</h2></Panel>
      </TabsContent>
      <TabsContent value="explore" className="pt-4">
        <Panel><h2 className="text-base font-semibold">پنل کاوش</h2></Panel>
      </TabsContent>
    </Tabs>
  );
}

export function TabsComposition() {
  return (
    <Gallery
      title="Tabs · ترکیب و وضعیت"
      description="ریشهٔ Tabs state انتخاب را مدیریت می‌کند؛ subpartها trigger و panel را به همان value وصل می‌کنند. composition نمونه از primitiveهای واقعی است و call-site تولیدی مستقیم در src/ پیدا نشد."
    >
      <Panel>
        <Sample label="Horizontal · RTL · active / idle / disabled"><TabsStatesExample /></Sample>
      </Panel>
      <Panel>
        <Sample label="Vertical · prop موجود در Radix root"><TabsVerticalExample /></Sample>
      </Panel>
    </Gallery>
  );
}
