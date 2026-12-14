import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import Boardcontentdataintro from "./BoardContentDataIntro";
import Boardaccordionchart from "./BoardAccordionChart";
import Boardspatiallayout, { AspectRatioLandscapePreview } from "./BoardSpatialLayout";
import Boardmediapresentation from "./BoardMediaPresentation";
import Boarddesignsystemdebt from "./BoardDesignSystemDebt";
import { ComparisonCarouselPreview, VerticalCarouselPreview } from "./CarouselAssetPreviews";
import { AuthenticatedImage } from "../../../../src/components/figma/AuthenticatedImage";
import { ImageWithFallback } from "../../../../src/components/figma/ImageWithFallback";
import { AspectRatio } from "../../../../src/components/ui/aspect-ratio";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../../../src/components/ui/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../../../../src/components/ui/carousel";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../../../src/components/ui/card";
import { ChartContainer } from "../../../../src/components/ui/chart";
import { BeforeAfterSlider } from "../../../../src/components/BeforeAfterSlider";
import { LazySection } from "../../../../src/components/LazySection";
import { OptimizedImage } from "../../../../src/components/OptimizedImage";
import { ZoomParallax } from "../../../../src/components/ZoomParallax";
import { BeforeAfterSliderPreview, AuthenticatedImagePreview, ImageWithFallbackPreview, LazySectionPreview, OptimizedImagePreview, ZoomParallaxPreview } from "./MediaAssetPreviews";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../../../../src/components/ui/resizable";
import { ScrollArea } from "../../../../src/components/ui/scroll-area";
import { Separator } from "../../../../src/components/ui/separator";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../../../../src/components/ui/table";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

export default function ContentAndDataCanvas() {
  return (
    <Canvas name="Content and Data" backgroundColor="#232323">
      <Storyboard id="BoardContentDataIntro" name="Content and Data — Intro" component={Boardcontentdataintro} layout={{ x: 0, y: 0, width: 1200, height: 900 }} />
      <Storyboard id="BoardAccordionChart" name="Content and Data — Disclosure & chart" component={Boardaccordionchart} layout={{ x: 1280, y: 0, width: 1060, height: 940 }} />
      <Storyboard id="BoardSpatialLayout" name="Content and Data — Spatial layout" component={Boardspatiallayout} layout={{ x: 2400, y: 0, width: 1160, height: 1120 }} />
      <Storyboard id="BoardMediaPresentation" name="Content and Data — Media presentation" component={Boardmediapresentation} layout={{ x: 3640, y: 0, width: 1160, height: 1320 }} />
      <Storyboard id="ContentDataDebt" name="Design System Debt" component={Boarddesignsystemdebt} layout={{ x: 4880, y: 0, width: 1360, height: 1160 }} />
    </Canvas>
  );
}

defineAsset(Card, {
  libraries: ["Design System"],
  usageInstructions: "Shared surface for grouping related content. Compose it with CardHeader, CardAction, CardContent and CardFooter; use a semantic action or link for interaction.",
  variants: {
    ContentSurface: {
      render: () => (
        <Card className="w-full max-w-sm">
          <CardHeader><CardTitle>انتخاب فرش</CardTitle><CardAction><span className="text-xs text-content-secondary">پیشنهاد</span></CardAction><CardDescription>یک توضیح کوتاه.</CardDescription></CardHeader>
          <CardContent>محتوای اصلی کارت</CardContent>
          <CardFooter>جزئیات</CardFooter>
        </Card>
      ),
    },
  },
});

defineAsset(Table, {
  libraries: ["Design System"],
  usageInstructions: "Semantic, horizontally scrollable table for structured comparisons and row-based data. Use the project’s existing list layout when tabular relationships are not needed.",
  variants: {
    Comparison: {
      render: () => (
        <Table>
          <TableCaption>گزینه‌های نمونه</TableCaption>
          <TableHeader><TableRow><TableHead>گزینه</TableHead><TableHead>مساحت</TableHead></TableRow></TableHeader>
          <TableBody><TableRow><TableCell>کاج روشن</TableCell><TableCell>۲۴ متر</TableCell></TableRow><TableRow><TableCell>خاکی نرم</TableCell><TableCell>۱۸ متر</TableCell></TableRow></TableBody>
          <TableFooter><TableRow><TableCell>دو گزینه</TableCell><TableCell>۴۲ متر</TableCell></TableRow></TableFooter>
        </Table>
      ),
    },
  },
});

defineAsset(Accordion, {
  libraries: ["Design System"],
  usageInstructions: "Expandable disclosure group for secondary details. Use it when readers can choose which information to reveal; use navigation for changing sections.",
  variants: {
    DeliveryDetails: {
      render: () => (
        <Accordion type="single" collapsible defaultValue="delivery">
          <AccordionItem value="delivery"><AccordionTrigger>ارسال چه زمانی انجام می‌شود؟</AccordionTrigger><AccordionContent>زمان ارسال در جزئیات محصول نشان داده می‌شود.</AccordionContent></AccordionItem>
          <AccordionItem value="care"><AccordionTrigger>نگهداری چطور انجام می‌شود؟</AccordionTrigger><AccordionContent>دستور نگهداری متناسب با جنس محصول ارائه می‌شود.</AccordionContent></AccordionItem>
        </Accordion>
      ),
    },
    MultipleDetails: {
      render: () => (
        <Accordion type="multiple" defaultValue={["delivery", "care"]}>
          <AccordionItem value="delivery"><AccordionTrigger>زمان ارسال</AccordionTrigger><AccordionContent>زمان ارسال در جزئیات محصول نشان داده می‌شود.</AccordionContent></AccordionItem>
          <AccordionItem value="care"><AccordionTrigger>نگهداری</AccordionTrigger><AccordionContent>دستور نگهداری متناسب با جنس محصول ارائه می‌شود.</AccordionContent></AccordionItem>
        </Accordion>
      ),
    },
  },
});

const chartConfig = { views: { label: "بازدید", color: "var(--color-brand-primary)" } };
const activity = [{ day: "شنبه", views: 22 }, { day: "یکشنبه", views: 35 }, { day: "دوشنبه", views: 28 }, { day: "سه‌شنبه", views: 47 }];

defineAsset(ChartContainer, {
  libraries: ["Design System"],
  usageInstructions: "Responsive theme-aware wrapper for Recharts compositions. Always provide a ChartConfig and a Recharts chart child; use a table when exact values matter more than a trend.",
  variants: {
    ActivityArea: {
      render: () => (
        <ChartContainer config={chartConfig} className="w-full max-w-[560px]">
          <AreaChart data={activity} margin={{ left: 4, right: 12, top: 10 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} width={30} />
            <Area dataKey="views" type="monotone" fill="var(--color-views)" fillOpacity={0.18} stroke="var(--color-views)" strokeWidth={2} />
          </AreaChart>
        </ChartContainer>
      ),
    },
  },
});

defineAsset(Carousel, {
  libraries: ["Design System"],
  usageInstructions: "Keyboard-operable, touch-friendly horizontal or vertical slide sequence for related visual choices. Use a list when all items should remain visible together.",
  variants: {
    ComparisonSlides: { render: () => <ComparisonCarouselPreview /> },
    VerticalSteps: { render: () => <VerticalCarouselPreview /> },
  },
});

defineAsset(AspectRatio, {
  libraries: ["Design System"],
  usageInstructions: "Keeps media inside a stable proportion while its width changes. Use for images or video with a known crop; avoid when the media should determine its natural height.",
  variants: {
    Landscape: { render: () => <AspectRatioLandscapePreview /> },
    Square: { render: () => <AspectRatio ratio={1} className="w-48 overflow-hidden rounded-md bg-surface-muted"><img src="/images/studio/example-good.webp" alt="نمونهٔ فضای آماده‌شده" className="size-full object-cover" /></AspectRatio> },
  },
});

defineAsset(ScrollArea, {
  libraries: ["Design System"],
  usageInstructions: "A contained viewport for long or wide content that must scroll within a bounded region. Prefer page scrolling when the surrounding content can grow naturally.",
  variants: {
    VerticalList: { render: () => <ScrollArea className="h-56 w-full max-w-[560px] rounded-md border border-border-subtle"><div className="space-y-3 p-4"><div className="text-sm">اندازه‌گیری · مرحلهٔ ۱</div><div className="text-sm">انتخاب رنگ · مرحلهٔ ۲</div><div className="text-sm">چیدمان · مرحلهٔ ۳</div><div className="text-sm">ثبت نهایی · مرحلهٔ ۴</div></div></ScrollArea> },
  },
});

defineAsset(ResizablePanelGroup, {
  libraries: ["Design System"],
  usageInstructions: "Splits an available region into user-resizable panels when readers benefit from adjusting the balance between adjacent views. Use a fixed grid for stable page layout.",
  variants: {
    HorizontalSplit: { render: () => <ResizablePanelGroup direction="horizontal" className="h-52 w-full max-w-[560px] overflow-hidden rounded-md border border-border-subtle"><ResizablePanel className="bg-surface-muted p-4">خلاصه</ResizablePanel><ResizableHandle withHandle aria-label="تغییر اندازهٔ پنل‌ها" /><ResizablePanel className="p-4">جزئیات</ResizablePanel></ResizablePanelGroup> },
  },
});

defineAsset(Separator, {
  libraries: ["Design System"],
  usageInstructions: "A decorative divider between adjacent content groups. Use semantic headings and section structure to communicate hierarchy; the separator itself is decorative by default.",
  variants: {
    Horizontal: { props: { orientation: "horizontal" } },
    Vertical: { props: { orientation: "vertical", className: "h-5" } },
  },
});

defineAsset(BeforeAfterSlider, {
  libraries: ["Design System"],
  usageInstructions: "Accessible interactive comparison for aligned before/after images. Provide accurate alternative text and a bounded parent with a stable ratio.",
  variants: { HomeComparison: { render: () => <BeforeAfterSliderPreview /> } },
});

defineAsset(OptimizedImage, {
  libraries: ["Design System"],
  usageInstructions: "Project image renderer for public local image assets; creates desktop and mobile WebP candidates and can prioritize LCP or defer off-screen loading. Remote and signed query URLs render directly.",
  variants: { LazyLocal: { render: () => <OptimizedImagePreview /> } },
});

defineAsset(ImageWithFallback, {
  libraries: ["Design System"],
  usageInstructions: "Image with a local loading overlay and a visible error placeholder when the image fails. Requires the app's i18n instance; use for editorial or public gallery images that can fail independently.",
  variants: { GalleryImage: { render: () => <ImageWithFallbackPreview /> } },
});

defineAsset(AuthenticatedImage, {
  libraries: ["Design System"],
  usageInstructions: "Compatibility image wrapper for public CDN and presigned URLs, with loading/error UX and optional fallbackSrc. Requires the app's i18n instance and does not add authentication headers.",
  variants: { PublicPreview: { render: () => <AuthenticatedImagePreview /> } },
});

defineAsset(LazySection, {
  libraries: ["Design System"],
  usageInstructions: "Defers rendering children until the section nears the viewport, with 200px root margin and 400px minimum-height defaults to reduce layout shift. Use for expensive below-fold sections, not ordinary image loading alone.",
  variants: { NearViewport: { render: () => <LazySectionPreview /> } },
});

defineAsset(ZoomParallax, {
  libraries: ["Design System"],
  usageInstructions: "Scroll-driven full-bleed image collage for immersive story sections. Supply ordered local image objects with descriptive alt text; use a static gallery for ordinary content grids.",
  variants: { LivingRoomStory: { render: () => <ZoomParallaxPreview /> } },
});
