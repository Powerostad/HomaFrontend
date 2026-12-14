import { ChevronLeft } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../../src/components/ui/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../src/components/ui/tabs";
import { Gallery, Panel, Sample } from "./Chrome";
import { BreadcrumbExample } from "./BoardPaths";
import { TabsVerticalExample } from "./BoardTabs";

function TabsVerticalProposal() {
  return (
    <Tabs dir="rtl" orientation="vertical" defaultValue="home" className="w-full max-w-xl flex-row gap-4">
      <TabsList aria-label="صفحه‌های عمودی" className="h-auto flex-col items-stretch">
        <TabsTrigger value="home" className="w-full h-9 flex-none justify-start">خانه</TabsTrigger>
        <TabsTrigger value="explore" className="w-full h-9 flex-none justify-start">کاوش</TabsTrigger>
      </TabsList>
      <TabsContent value="home" className="pt-0">
        <Panel><h2 className="text-base font-semibold">پنل فعال</h2></Panel>
      </TabsContent>
      <TabsContent value="explore" className="pt-0">
        <Panel><h2 className="text-base font-semibold">پنل کاوش</h2></Panel>
      </TabsContent>
    </Tabs>
  );
}

function BreadcrumbRtlProposal() {
  return (
    <Breadcrumb dir="rtl">
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="/">خانه</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator><ChevronLeft /></BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href="/explore">کاوش</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator><ChevronLeft /></BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbPage>آپلود تصویر فضا</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function NavigationDebt() {
  return (
    <Gallery
      title="Design System Debt"
      description="The other storyboards on this canvas depict the target end-state. This one lists the code changes that get there. Prod is deliberately NOT touched in this pass."
    >
      <Panel>
        <h2 className="text-lg font-semibold">Vertical Tabs inherit the horizontal list styling</h2>
        <ul className="list-disc space-y-2 pr-5 text-sm leading-6 text-content-secondary">
          <li><code dir="ltr">src/components/ui/tabs.tsx:11–20</code> passes the Radix root orientation while fixing the root layout as a column.</li>
          <li><code dir="ltr">src/components/ui/tabs.tsx:24–53</code> fixes the list as <code dir="ltr">inline-flex h-9</code> and triggers as a horizontal flex row.</li>
        </ul>
        <p className="text-sm leading-6"><strong>Fix · </strong>Style list and triggers from <code dir="ltr">data-orientation</code>, or limit the exposed orientation to horizontal if vertical is not part of the component contract.</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3 rounded-xl border-2 border-feedback-error p-4">
            <strong>Before · real production component</strong>
            <Sample label="orientation=vertical"><TabsVerticalExample /></Sample>
          </div>
          <div className="space-y-3 rounded-xl border-2 border-feedback-success p-4">
            <strong>After · proposed composition with the same production roots</strong>
            <Sample label="explicit vertical list and triggers"><TabsVerticalProposal /></Sample>
          </div>
        </div>
      </Panel>
      <Panel>
        <h2 className="text-lg font-semibold">Breadcrumb defaults to a right-pointing separator in RTL</h2>
        <ul className="list-disc space-y-2 pr-5 text-sm leading-6 text-content-secondary">
          <li><code dir="ltr">src/components/ui/breadcrumb.tsx:7–8</code> imports <code dir="ltr">ChevronRight</code>.</li>
          <li><code dir="ltr">src/components/ui/breadcrumb.tsx:12–13 and 70–83</code> uses it as the default separator; the root accepts <code dir="ltr">dir="rtl"</code> but does not adapt the icon.</li>
          <li><code dir="ltr">src/i18n/config.ts:15–20 and 24–26</code> configures fa and ar as RTL languages.</li>
        </ul>
        <p className="text-sm leading-6"><strong>Fix · </strong>Choose or orient the separator from the inherited direction so the path cue follows RTL reading order.</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3 rounded-xl border-2 border-feedback-error p-4">
            <strong>Before · shared default</strong>
            <Sample label="dir=rtl · default ChevronRight"><BreadcrumbExample /></Sample>
          </div>
          <div className="space-y-3 rounded-xl border-2 border-feedback-success p-4">
            <strong>After · proposed direction-aware icon</strong>
            <Sample label="dir=rtl · ChevronLeft"><BreadcrumbRtlProposal /></Sample>
          </div>
        </div>
      </Panel>
      <p className="text-xs leading-6 text-content-secondary">Common pitfalls (illustrative): treating every path separator as route navigation, composing triggers without their matching content value, and clicking a language menu during a render-only check. Declare the capability when you fix the production component; this board does not change application code.</p>
    </Gallery>
  );
}
