import { ChevronLeft } from "lucide-react";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "../../../../src/components/ui/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../src/components/ui/tabs";
import { Gallery, Sample } from "./Chrome";

export function Navigation() {
  return (
    <Gallery title="ناوبری" description="مسیر صفحه و جابه‌جایی بین نماهای هم‌سطح.">
      <div className="grid gap-5">
        <Sample label="Breadcrumb">
          <Breadcrumb aria-label="مسیر صفحه">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#HomaOverviewNavigation">خانه</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator><ChevronLeft /></BreadcrumbSeparator>
              <BreadcrumbItem><BreadcrumbPage>استودیو</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Sample>
        <Sample label="Tabs">
          <Tabs dir="rtl" defaultValue="projects">
            <TabsList aria-label="فضای کار">
              <TabsTrigger value="projects">پروژه‌ها</TabsTrigger>
              <TabsTrigger value="gallery">گالری</TabsTrigger>
            </TabsList>
            <TabsContent value="projects" className="text-sm">پروژه‌های من</TabsContent>
            <TabsContent value="gallery" className="text-sm">گالری من</TabsContent>
          </Tabs>
        </Sample>
      </div>
    </Gallery>
  );
}
