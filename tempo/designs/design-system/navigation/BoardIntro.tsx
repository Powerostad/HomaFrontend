import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../src/components/ui/tabs";
import { Gallery, Panel, Sample, Stat } from "./Chrome";

export function TabsExample() {
  return (
    <Tabs dir="rtl" defaultValue="home" className="w-full max-w-xl">
      <TabsList aria-label="صفحه‌های نمونه">
        <TabsTrigger value="home">خانه</TabsTrigger>
        <TabsTrigger value="explore">کاوش</TabsTrigger>
        <TabsTrigger value="upload">آپلود تصویر فضا</TabsTrigger>
      </TabsList>
      <TabsContent value="home" className="pt-4">
        <Panel>
          <h2 className="text-base font-semibold">خانه</h2>
          <p className="text-sm leading-6 text-content-secondary">تب فعال از همان composition واقعی Tabs استفاده می‌کند.</p>
        </Panel>
      </TabsContent>
      <TabsContent value="explore" className="pt-4">
        <Panel><h2 className="text-base font-semibold">کاوش</h2></Panel>
      </TabsContent>
      <TabsContent value="upload" className="pt-4">
        <Panel><h2 className="text-base font-semibold">آپلود تصویر فضا</h2></Panel>
      </TabsContent>
    </Tabs>
  );
}

export function NavigationIntro() {
  return (
    <Gallery
      title="پیمایش و مسیر"
      description="این خانواده مسیر صفحه، جابه‌جایی میان محتوا و تغییر زبان را پوشش می‌دهد. ریشه‌های مشترک از اجزای واقعی پروژه هستند؛ ترکیب نمونهٔ Tabs برای معرفی composition است، چون در src/ فراخوانی تولیدی مستقیمی پیدا نشد."
    >
      <div className="grid grid-cols-3 gap-3">
        <Stat value="6" label="ریشهٔ قابل‌استفاده" />
        <Stat value="2" label="نمایش ContextBar" />
        <Stat value="2" label="ورودی تغییر زبان" />
      </div>
      <Panel>
        <Sample label="Tabs · ترکیب واقعی از primitiveهای پروژه">
          <TabsExample />
        </Sample>
      </Panel>
      <div className="grid grid-cols-2 gap-4">
        <Panel>
          <h2 className="text-base font-semibold">مسیر و breadcrumb</h2>
          <p className="text-sm leading-6 text-content-secondary">Breadcrumb یک primitive ترکیبی از ریشه، فهرست، آیتم، لینک، صفحه، جداکننده و ellipsis است. ContextBar مسیر واقعی صفحهٔ Try-On را در نوار جمع‌وجور نمایش می‌دهد.</p>
        </Panel>
        <Panel>
          <h2 className="text-base font-semibold">زبان</h2>
          <p className="text-sm leading-6 text-content-secondary">LanguageSwitcher منوی چندزبانه است؛ BilingualSwitch میان زبان فعلی و زبان دیگر میانبر می‌سازد.</p>
        </Panel>
      </div>
    </Gallery>
  );
}
