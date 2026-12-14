import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../../src/components/ui/breadcrumb";
import { ContextBarAssetPreview, SSRContextBarAssetPreview } from "./AssetPreviews";
import { Gallery, Panel, Sample } from "./Chrome";

export function BreadcrumbExample() {
  return (
    <Breadcrumb dir="rtl">
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="/">خانه</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="/explore">کاوش</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>آپلود تصویر فضا</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function BreadcrumbCollapsedExample() {
  return (
    <Breadcrumb dir="rtl">
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="/">خانه</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>آپلود تصویر فضا</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function NavigationPaths() {
  return (
    <Gallery
      title="مسیر صفحه"
      description="Breadcrumb یک کیت ترکیبی است؛ ContextBar نوار فشردهٔ صفحهٔ Try-On را رندر می‌کند. مسیر سه‌مرحله‌ای از call-site واقعی UploadPage برداشته شده است."
    >
      <Panel>
        <Sample label="Breadcrumb · کامل · dir=rtl"><BreadcrumbExample /></Sample>
        <Sample label="Breadcrumb · مسیر فشرده با ellipsis"><BreadcrumbCollapsedExample /></Sample>
      </Panel>
      <div className="grid gap-4">
        <Panel>
          <h2 className="text-base font-semibold">ContextBar · client routing</h2>
          <p className="text-sm text-content-secondary">درخت واقعی با MemoryRouter و i18n عمومی ایزوله رندر می‌شود.</p>
          <ContextBarAssetPreview />
        </Panel>
        <Panel>
          <h2 className="text-base font-semibold">SSRContextBar · crawler-safe links</h2>
          <p className="text-sm text-content-secondary">SSRSafeLink در مرحلهٔ اولیه href واقعی می‌دهد و پس از mount از React Router استفاده می‌کند.</p>
          <SSRContextBarAssetPreview />
        </Panel>
      </div>
    </Gallery>
  );
}
