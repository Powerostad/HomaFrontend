import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../../../src/components/ui/accordion";
import { ChartContainer } from "../../../../src/components/ui/chart";
import { Page, Sample, Surface } from "./Chrome";

const chartConfig = {
  views: { label: "بازدید", color: "var(--color-brand-primary)" },
};

const activity = [
  { day: "شنبه", views: 22 },
  { day: "یکشنبه", views: 35 },
  { day: "دوشنبه", views: 28 },
  { day: "سه‌شنبه", views: 47 },
  { day: "چهارشنبه", views: 39 },
  { day: "پنجشنبه", views: 54 },
];

export function AccordionChartBoard() {
  return (
    <Page
      title="افشا و روند داده"
      description="Accordion برای جزئیات انتخابی، و ChartContainer برای قاب‌بندی نمودارهای واقعی Recharts استفاده می‌شوند. هر دو ریشه با قطعات فرزند خودشان ترکیب شده‌اند."
    >
      <div className="grid gap-5 xl:grid-cols-2">
        <Surface title="پرسش‌های بازشونده">
          <Sample label="Accordion · single / collapsible">
            <Accordion type="single" collapsible defaultValue="fit" className="w-full">
              <AccordionItem value="fit">
                <AccordionTrigger>چطور اندازهٔ مناسب را انتخاب کنم؟</AccordionTrigger>
                <AccordionContent>طول و عرض اتاق را اندازه بگیرید و از هر طرف فضای رفت‌وآمد بگذارید.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="care">
                <AccordionTrigger>نگهداری روزانه چطور انجام می‌شود؟</AccordionTrigger>
                <AccordionContent>مراقبت متناسب با جنس و میزان رفت‌وآمد انتخاب کنید.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="delivery">
                <AccordionTrigger>ارسال چه زمانی انجام می‌شود؟</AccordionTrigger>
                <AccordionContent>زمان ارسال را پیش از ثبت سفارش در جزئیات محصول بررسی کنید.</AccordionContent>
              </AccordionItem>
            </Accordion>
          </Sample>
          <Sample label="Accordion · multiple">
            <Accordion type="multiple" defaultValue={["fit", "care"]} className="w-full">
              <AccordionItem value="fit"><AccordionTrigger>اندازه‌گیری</AccordionTrigger><AccordionContent>ابعاد فضای مورد نظر را ثبت کنید.</AccordionContent></AccordionItem>
              <AccordionItem value="care"><AccordionTrigger>نگهداری</AccordionTrigger><AccordionContent>دستور نگهداری محصول را بررسی کنید.</AccordionContent></AccordionItem>
            </Accordion>
          </Sample>
        </Surface>

        <Surface title="نمودار واکنش‌گرا">
          <Sample label="ChartContainer · Recharts AreaChart">
            <ChartContainer config={chartConfig} className="w-full max-w-[680px]">
              <AreaChart data={activity} margin={{ left: 4, right: 12, top: 10 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} width={30} />
                <Area dataKey="views" type="monotone" fill="var(--color-views)" fillOpacity={0.18} stroke="var(--color-views)" strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </Sample>
          <p className="text-xs leading-6 text-content-secondary">مقادیر صرفاً نمونه‌اند. نام سری و رنگ از config نمودار می‌آیند؛ مقیاس و شکل نمودار را Recharts رسم می‌کند.</p>
        </Surface>
      </div>
    </Page>
  );
}

export default AccordionChartBoard;
